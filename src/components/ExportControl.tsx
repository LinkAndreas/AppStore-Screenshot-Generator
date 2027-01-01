import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import JSZip from 'jszip';
import FileSaver from 'file-saver';
import { toBlob } from 'html-to-image';
import { useConfig, type DeviceType } from '../store/ConfigContext';
import { SCREEN_DIMENSIONS } from '../constants';
import { DEVICES, DEVICE_EXPORT_NAMES, DEVICE_TYPES } from '../shared/layout';
import { APP_NAME } from '../brand';

type ExportMode = 'selected' | 'locales' | 'devices' | 'full';

/**
 * The export button and its menu. In the sidebar it is a split button that remembers the choice;
 * compact (the phone's top bar) it is one button whose menu starts the chosen export. Exports read
 * the screens from the canvas, so the canvas has to stay mounted and laid out.
 */
export const ExportControl = ({ compact = false }: { compact?: boolean }) => {
  const config = useConfig();
  const { isProcessing, setIsProcessing, processingMessage, setProcessingMessage, t } = config;

  const [showExportMenu, setShowExportMenu] = useState(false);
  const [exportMode, setExportMode] = useState<ExportMode>('full');
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setShowExportMenu(false);
    };
    document.addEventListener('pointerdown', handleClickOutside);
    return () => document.removeEventListener('pointerdown', handleClickOutside);
  }, []);

  // --- Export Capture Logic ---

  const sanitizeFilename = (name: string) => {
    // Remove dots and other characters except final extension to prevent Chrome "Safe Browsing" renaming
    const base = name.replace(/\.zip$/i, '').replace(/[^a-z0-9_-]/gi, '_');
    return `${base}.zip`;
  };

  const captureCurrentScreens = async (zip: JSZip, device: DeviceType, folderName?: string) => {
    console.log(`[Export] Capturing ${device} set...`);
    const sequenceNode = document.getElementById('sequence-container');
    if (!sequenceNode) return;

    const screensElems = Array.from(sequenceNode.querySelectorAll('.app-screen')) as HTMLElement[];
    if (screensElems.length === 0) {
      console.warn(`[Export] No screens found for ${device}.`);
      return;
    }

    const { width, height } = SCREEN_DIMENSIONS[device];

    for (let i = 0; i < screensElems.length; i++) {
      const screen = screensElems[i];
      try {
        const blob = await toBlob(screen, {
          canvasWidth: width,
          canvasHeight: height,
          width: width,
          height: height,
          quality: 1.0,
          pixelRatio: 1,
          style: { transform: 'scale(1)', margin: '0', transformOrigin: 'top left' }
        });

        if (blob) {
          const filename = `screen_${i + 1}.png`;
          if (folderName) {
            zip.file(`${folderName}/${filename}`, blob);
          } else {
            zip.file(filename, blob);
          }
        }
      } catch (err) {
        console.error(`[Export] Failed to capture screen ${i + 1}:`, err);
      }
      await new Promise(resolve => setTimeout(resolve, 50));
    }
  };

  const triggerDownload = async (zip: JSZip, filename: string) => {
    const cleanName = sanitizeFilename(filename);
    console.log(`[Export] Preparing download for: ${cleanName}`);
    
    // Standard ZIP generation
    const content = await zip.generateAsync({
      type: 'blob',
      mimeType: 'application/zip',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 }
    });
    
    console.log(`[Export] ZIP generated (${(content.size / 1024).toFixed(1)} KB). Calling FileSaver...`);

    try {
      // Use FileSaver's saveAs which handles Chrome's strange blob naming internally
      FileSaver.saveAs(content, cleanName);
    } catch (e) {
      console.warn('[Export] FileSaver failed, using anchor fallback', e);
      const url = URL.createObjectURL(content);
      const link = document.createElement('a');
      link.href = url;
      link.download = cleanName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  };

  /** Devices with screens (in one language, or in any), so exports skip empty folders. */
  const exportDevices = (locId?: string) => DEVICE_TYPES.filter(d => config.screenCount(d, locId) > 0);

  const handleExportSelected = async () => {
    setIsProcessing(true);
    setProcessingMessage(config.t('processing.capturing', { device: config.activeDeviceType }));
    await new Promise(resolve => setTimeout(resolve, 150));

    const zip = new JSZip();
    try {
      await captureCurrentScreens(zip, config.activeDeviceType);
      await triggerDownload(zip, `${APP_NAME}_${DEVICE_EXPORT_NAMES[config.activeDeviceType]}_${config.activeLocalizationId}.zip`);
    } catch (err) {
      console.error('[Export] Error:', err);
      alert('Export failed. Check console.');
    } finally {
      setIsProcessing(false);
      setProcessingMessage('');
    }
  };

  const handleExportAll = async () => {
    setIsProcessing(true);
    const deviceName = DEVICE_EXPORT_NAMES[config.activeDeviceType];
    setProcessingMessage(config.t('processing.preparing.device', { device: deviceName }));
    await new Promise(resolve => setTimeout(resolve, 150));

    const zip = new JSZip();
    const originalActiveId = config.activeLocalizationId;
    try {
      for (const loc of config.localizations) {
        setProcessingMessage(config.t('processing.capturing.loc', { device: deviceName, locale: loc.id }));
        config.setActiveLocalizationId(loc.id);
        await new Promise(resolve => setTimeout(resolve, 800)); // Increased wait for render
        await captureCurrentScreens(zip, config.activeDeviceType, loc.id);
      }
      config.setActiveLocalizationId(originalActiveId);
      await triggerDownload(zip, `${APP_NAME}_${deviceName}_All_Languages.zip`);
    } catch (err) {
      console.error('[Export] Error:', err);
      alert('Bulk export failed.');
    } finally {
      setIsProcessing(false);
      setProcessingMessage('');
    }
  };

  const handleExportEverything = async () => {
    setIsProcessing(true);
    setProcessingMessage(config.t('processing.preparing.full'));
    await new Promise(resolve => setTimeout(resolve, 200));

    const zip = new JSZip();
    const originalActiveId = config.activeLocalizationId;
    const originalDeviceType = config.activeDeviceType;

    try {
      for (const device of exportDevices()) {
        config.setActiveDeviceType(device);
        const deviceDir = DEVICE_EXPORT_NAMES[device];
        for (const loc of config.localizations) {
          if (config.screenCount(device, loc.id) === 0) continue;
          setProcessingMessage(config.t('processing.capturing.loc', { device, locale: loc.id }));
          config.setActiveLocalizationId(loc.id);
          await new Promise(resolve => setTimeout(resolve, 800));
          await captureCurrentScreens(zip, device, `${deviceDir}/${loc.id}`);
        }
      }
      config.setActiveDeviceType(originalDeviceType);
      config.setActiveLocalizationId(originalActiveId);

      await triggerDownload(zip, `${APP_NAME}_All_Screenshots.zip`);
    } catch (err) {
      console.error('[Export] Error:', err);
      alert('Total asset export failed.');
    } finally {
      setIsProcessing(false);
      setProcessingMessage('');
    }
  };

  const handleExportDevices = async () => {
    setIsProcessing(true);
    setProcessingMessage(config.t('processing.preparing.all', { locale: config.activeLocalizationId }));
    await new Promise(resolve => setTimeout(resolve, 150));

    const zip = new JSZip();
    const originalDeviceType = config.activeDeviceType;
    try {
      for (const device of exportDevices(config.activeLocalizationId)) {
        config.setActiveDeviceType(device);
        setProcessingMessage(config.t('processing.capturing', { device: DEVICES[device].label }));
        await new Promise(resolve => setTimeout(resolve, 800));
        const deviceDir = DEVICE_EXPORT_NAMES[device];
        await captureCurrentScreens(zip, device, deviceDir);
      }
      config.setActiveDeviceType(originalDeviceType);
      await triggerDownload(zip, `${APP_NAME}_All_Devices_${config.activeLocalizationId}.zip`);
    } catch (err) {
      console.error('[Export] Error:', err);
      alert('Export failed.');
    } finally {
      setIsProcessing(false);
      setProcessingMessage('');
    }
  };

  // --- Export Mode Configuration ---

  const activeLanguage = config.localizations.find(l => l.id === config.activeLocalizationId)?.name ?? config.activeLocalizationId;
  const deviceName = t(`device.${config.activeDeviceType}`);
  const bothDevices = t('export.allDevices');

  // Each mode reads as "what", "which languages", e.g. "All devices, All languages".
  const EXPORT_MODES = {
    selected: {
      title: `${deviceName}, ${activeLanguage}`,
      handler: handleExportSelected,
      isEnabled: config.screens.length > 0
    },
    locales: {
      title: `${deviceName}, ${t('export.allLanguages')}`,
      handler: handleExportAll,
      isEnabled: config.screenCount(config.activeDeviceType) > 0
    },
    devices: {
      title: `${bothDevices}, ${activeLanguage}`,
      handler: handleExportDevices,
      isEnabled: exportDevices(config.activeLocalizationId).length > 0
    },
    full: {
      title: `${bothDevices}, ${t('export.allLanguages')}`,
      handler: handleExportEverything,
      isEnabled: config.projectHasScreens
    }
  };

  const currentMode = EXPORT_MODES[exportMode];

  const handleMainExport = () => {
    if (currentMode.isEnabled && !isProcessing) {
      currentMode.handler();
    }
  };


  const menu = showExportMenu && !isProcessing && (
    <div className="export-dropdown" role="menu">
      <div className="section-header">{t('export.menu.heading')}</div>
      {(Object.keys(EXPORT_MODES) as ExportMode[]).map(mode => (
        <button
          key={mode}
          role={compact ? 'menuitem' : 'menuitemradio'}
          aria-checked={compact ? undefined : exportMode === mode}
          className="dropdown-item"
          disabled={!EXPORT_MODES[mode].isEnabled}
          onClick={() => {
            setShowExportMenu(false);
            if (compact) EXPORT_MODES[mode].handler();
            else setExportMode(mode);
          }}
        >
          <span>{EXPORT_MODES[mode].title}</span>
          {!compact && exportMode === mode && <Check size={16} strokeWidth={2.5} />}
        </button>
      ))}
    </div>
  );

  if (compact) {
    return (
      <div className="export-container compact" ref={menuRef}>
        <button
          className="primary export-compact"
          aria-haspopup="menu"
          aria-expanded={showExportMenu}
          disabled={isProcessing || !config.projectHasScreens}
          onClick={() => setShowExportMenu(open => !open)}
        >
          {t('canvas.step3.title')}
        </button>
        {menu}
      </div>
    );
  }

  return (
    <>
      <div className="export-container" ref={menuRef}>
        {menu}
        <div className="export-split-button">
          <button className="main-action" onClick={handleMainExport} disabled={isProcessing || !currentMode.isEnabled}>
            {isProcessing ? <><span className="spinner-mini" /> {t('processing.title')}</> : t('export.button')}
          </button>
          <button
            className="toggle-action"
            aria-label={t('export.menu.heading')}
            aria-expanded={showExportMenu}
            onClick={() => setShowExportMenu(open => !open)}
            disabled={isProcessing}
          >
            <ChevronDown size={18} style={{ transform: showExportMenu ? 'rotate(180deg)' : 'none' }} />
          </button>
        </div>
      </div>
      <div className="export-status">{processingMessage || currentMode.title}</div>
    </>
  );
};
