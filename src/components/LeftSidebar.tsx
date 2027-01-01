import { useConfig, type Localization } from '../store/ConfigContext';
import { SCREEN_DIMENSIONS } from '../constants';
import { LOCALIZATION_PRESETS } from '../translations';
import { Plus, Sun, Moon, Trash2, Smartphone, Tablet, Check, Laptop, Watch, BookOpen, type LucideIcon } from 'lucide-react';
import { DEVICE_TYPES, type DeviceType as Device } from '../shared/layout';
import { CURRENT_VERSION } from '../releaseNotes';
import { BrandMark } from './BrandMark';
import { APP_NAME } from '../brand';
import { ExportControl } from './ExportControl';
import { useIsMobile } from '../hooks/useIsMobile';

const DEVICE_ICONS: Record<Device, LucideIcon> = {
  iPhone: Smartphone,
  iPhoneDuoInner: BookOpen,
  iPhoneDuoOuter: Smartphone,
  iPad: Tablet,
  Mac: Laptop,
  WatchUltra: Watch,
  Watch: Watch,
};

/** URL language code of the legal pages (legal/site.ts) for a UI language, e.g. pt-BR → pt-br, zh-CN → zh. */
const legalPageLanguage = (uiLanguage: string) => (uiLanguage === 'pt-BR' ? 'pt-br' : uiLanguage.split('-')[0]);

export const LeftSidebar = () => {
  const config = useConfig();
  const { isProcessing, t } = config;
  const isMobile = useIsMobile();

  const handleAddLocalization = (loc: Localization) => {
    config.addLocalization(loc);
  };

  return (
    <div className="sidebar sidebar-left">
      <div className="sidebar-header">
        <BrandMark size={36} className="brand-mark" />
        <div className="branding">
          <h1 className="branding-title">{APP_NAME}</h1>
          <p className="branding-subtitle">{t('app.tagline')}</p>
        </div>
        <button
          className="icon-btn"
          onClick={config.toggleTheme}
          title={config.theme === 'dark' ? t('theme.light') : t('theme.dark')}
          aria-label={config.theme === 'dark' ? t('theme.light') : t('theme.dark')}
        >
          {config.theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>

      <div className="sidebar-content">
        <div className="panel-group">
          <h3>{t('device.section')}</h3>
          <div className="card flush loc-list" role="listbox" aria-label={t('device.section')}>
            {DEVICE_TYPES.map(device => {
              const isActive = config.activeDeviceType === device;
              const Icon = DEVICE_ICONS[device];
              const count = config.screenCount(device, config.activeLocalizationId);
              return (
                <div
                  key={device}
                  role="option"
                  aria-selected={isActive}
                  className={`loc-row device-row ${isActive ? 'active' : ''}`}
                  onClick={() => config.setActiveDeviceType(device)}
                >
                  <span className="device-icon"><Icon size={17} /></span>
                  <span className="device-text">
                    <span className="loc-name">{t(`device.${device}`)}</span>
                    <span className="device-size">{SCREEN_DIMENSIONS[device].width} × {SCREEN_DIMENSIONS[device].height}</span>
                  </span>
                  {count > 0 && <span className="device-count">{count}</span>}
                  {isActive && <span className="loc-check"><Check size={16} strokeWidth={2.5} /></span>}
                </div>
              );
            })}
          </div>
        </div>

        <div className="panel-group">
          <div className="section-title-row">
            <h3 className="section-title">{t('language.section')}</h3>
            <div className="add-locale">
              <select
                onChange={(e) => {
                  const preset = LOCALIZATION_PRESETS.find(p => p.id === e.target.value);
                  if (preset) handleAddLocalization(preset);
                  e.target.value = '';
                }}
                disabled={isProcessing}
                value=""
                aria-label={t('language.add')}
                title={t('language.add')}
              >
                <option value="" disabled>{t('language.add')}</option>
                {LOCALIZATION_PRESETS.filter(p => !config.localizations.some(l => l.id === p.id)).map(p => (
                  <option key={p.id} value={p.id}>{p.flag} {p.name}</option>
                ))}
              </select>
              <button className="icon-btn small accent" tabIndex={-1} disabled={isProcessing}>
                <Plus size={16} />
              </button>
            </div>
          </div>

          <div className="card flush loc-list">
            {config.localizations.map(loc => {
              const isActive = config.activeLocalizationId === loc.id;
              return (
                <div
                  key={loc.id}
                  className={`loc-row ${isActive ? 'active' : ''} ${isProcessing && !isActive ? 'disabled' : ''}`}
                  onClick={() => !isProcessing && config.setActiveLocalizationId(loc.id)}
                >
                  <span className="loc-flag">{loc.flag}</span>
                  <span className="loc-name">{loc.name}</span>
                  {loc.id !== 'en-US' && !isProcessing && (
                    <button
                      className="loc-remove"
                      onClick={(e) => { e.stopPropagation(); config.removeLocalization(loc.id); }}
                      aria-label={`Remove ${loc.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                  {isActive && <span className="loc-check"><Check size={16} strokeWidth={2.5} /></span>}
                </div>
              );
            })}
          </div>
          <p className="hint">{t('language.hint')}</p>
        </div>
      </div>

      <div className="sidebar-footer">

        {!isMobile && <ExportControl />}
        <button className="whats-new-link" onClick={() => config.setShowWhatsNew(true)}>
          {t('whatsNew.link')} ({CURRENT_VERSION})
        </button>
        {/* Static pages next to the app (legal/); a new tab keeps the open project and its screenshots. */}
        <nav className="legal-links" aria-label={t('legal.nav')}>
          {(['imprint', 'privacy', 'versions'] as const).map(page => (
            <a key={page} href={`/${page}/${legalPageLanguage(config.uiLanguage)}/`} target="_blank" rel="noopener">
              {t(`legal.${page}`)}
            </a>
          ))}
          <a href="https://github.com/LinkAndreas/AppStore-Screenshot-Generator" target="_blank" rel="noopener">
            {t('legal.source')}
          </a>
        </nav>
      </div>
    </div>
  );
};
