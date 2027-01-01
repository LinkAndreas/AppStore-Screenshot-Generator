import React from 'react';
import { useConfig } from '../store/ConfigContext';
import type { ScreenConfig } from '../store/ConfigContext';
import { SCREEN_DIMENSIONS } from '../constants';
import { checkScreenshot } from '../utils/imageValidation';
import { offsetLimit } from '../shared/layout';
import { ScreenArtwork } from './ScreenArtwork';
import { EmptyState } from './EmptyState';
import { useIsMobile } from '../hooks/useIsMobile';

/** The canvas shows the artwork at a quarter of its pixel size at 100% zoom. */
const PREVIEW_SCALE = 0.25;

interface ScreenCardProps {
  screen: ScreenConfig;
  index: number;
  isSelected: boolean;
  zoom: number;
  canDrag: boolean;
  onSelect: () => void;
  onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  updateScreen: (id: string, updates: Partial<ScreenConfig>) => void;
}

/** A screen on the canvas: the full-size artwork scaled down, editable in place. */
const ScreenCard = ({ screen, index, isSelected, zoom, canDrag, onSelect, onFileSelect, updateScreen }: ScreenCardProps) => {
  const { activeDeviceType, setRightSidebarTab, setExpandedSections, t } = useConfig();
  const canvasDim = SCREEN_DIMENSIONS[activeDeviceType];
  const scale = PREVIEW_SCALE * zoom;

  return (
    <div
      className={`screen-wrapper ${isSelected ? 'selected' : ''}`}
      data-screen-id={screen.id}
      data-label={t('canvas.screenLabel', { n: String(index + 1) })}
      onClick={onSelect}
      style={{ width: canvasDim.width * scale, height: canvasDim.height * scale }}
    >
      <ScreenArtwork
        className="app-screen"
        style={{ transform: `scale(${scale})` }}
        screen={screen}
        device={activeDeviceType}
        editing={{
          onChange: (updates) => updateScreen(screen.id, updates),
          onTextClick: (kind) => {
            onSelect();
            setRightSidebarTab('content');
            setExpandedSections(prev => prev.includes(kind) ? prev : [...prev, kind]);
          },
          onFileSelect,
          titlePlaceholder: t('content.titlePlaceholder'),
          subtitlePlaceholder: t('content.subtitlePlaceholder'),
          displayScale: scale,
          canDrag,
          maxOffset: offsetLimit(activeDeviceType),
        }}
      />
    </div>
  );
};

// ---------------------------------------------------------------------------
// CanvasRenderer — top-level container
// ---------------------------------------------------------------------------

export const CanvasRenderer = () => {
  const { screens, selectedScreenId, setSelectedScreenId, canvasZoom, updateScreen, t, activeDeviceType, setAppError, mobileTab, rightSidebarTab } = useConfig();
  const isMobile = useIsMobile();
  const areaRef = React.useRef<HTMLDivElement>(null);
  const [area, setArea] = React.useState({ width: 0, height: 0 });

  React.useLayoutEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setArea({ width: el.clientWidth, height: el.clientHeight }));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Phones show one whole screen at a time, as large as fits, with the neighbours peeking in.
  const dim = SCREEN_DIMENSIONS[activeDeviceType];
  const fit = Math.min((area.height - 32) / dim.height, (area.width - 64) / dim.width) / PREVIEW_SCALE;
  const zoom = isMobile ? Math.max(0.05, fit) : canvasZoom;
  const sidePadding = isMobile ? Math.max(0, (area.width - dim.width * PREVIEW_SCALE * zoom) / 2) : undefined;

  // Phones: bring the selected screen to the middle; jump when only the size changed, glide otherwise.
  const shown = React.useRef<string | null>(null);
  React.useEffect(() => {
    const el = areaRef.current;
    const card = el?.querySelector<HTMLElement>(`[data-screen-id="${selectedScreenId}"]`);
    if (!isMobile || !el || !card) return;
    const left = card.offsetLeft + card.offsetWidth / 2 - el.clientWidth / 2;
    const glide = shown.current !== selectedScreenId && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    shown.current = selectedScreenId;
    if (Math.abs(el.scrollLeft - left) > 2) el.scrollTo({ left, behavior: glide ? 'smooth' : 'instant' });
  }, [isMobile, selectedScreenId, zoom, area.width, screens]);

  // Phones: the screen swiped into the middle becomes the selected one, so Style applies to it.
  const settle = React.useRef(0);
  React.useEffect(() => () => window.clearTimeout(settle.current), []);
  const handleScroll = () => {
    if (!isMobile) return;
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      const el = areaRef.current;
      if (!el) return;
      const middle = el.scrollLeft + el.clientWidth / 2;
      const distance = (c: HTMLElement) => Math.abs(c.offsetLeft + c.offsetWidth / 2 - middle);
      const cards = [...el.querySelectorAll<HTMLElement>('[data-screen-id]')];
      if (!cards.length) return;
      const nearest = cards.reduce((a, b) => (distance(b) < distance(a) ? b : a)).dataset.screenId!;
      if (nearest !== selectedScreenId) {
        shown.current = nearest;
        setSelectedScreenId(nearest);
      }
    }, 120);
  };
  const canDrag = !isMobile || (mobileTab === 'customize' && rightSidebarTab === 'layout');

  // Arrow keys nudge the selected device (Shift for bigger steps), unless the user is typing.
  const selected = screens.find(s => s.id === selectedScreenId);
  React.useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('input, textarea, select, [contenteditable="true"]')) return;
      const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!dir || e.metaKey || e.ctrlKey || e.altKey) return;
      e.preventDefault();
      const { width } = SCREEN_DIMENSIONS[activeDeviceType];
      const step = Math.max(1, Math.round(width * (e.shiftKey ? 0.025 : 0.0025)));
      const limit = offsetLimit(activeDeviceType);
      const clamp = (v: number) => Math.max(-limit, Math.min(limit, v));
      updateScreen(selected.id, { offsetX: clamp(selected.offsetX + dir[0] * step), offsetY: clamp(selected.offsetY + dir[1] * step) });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected, activeDeviceType, updateScreen]);

  const handleFileSelect = async (screenId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const problem = await checkScreenshot(file, activeDeviceType);
      if (problem) {
        setAppError(t('error.dimension', problem));
        e.target.value = '';
        return;
      }
      updateScreen(screenId, { imageObjUrl: URL.createObjectURL(file) });
    }
  };

  return (
    <div className="canvas-area" ref={areaRef} onScroll={handleScroll}>
      {screens.length === 0 ? (
        <EmptyState areaHeight={area.height} />
      ) : (
        <div id="sequence-container" className="sequence-container" style={{ paddingInline: sidePadding }}>
          {screens.map((screen, index) => (
            <ScreenCard
              key={screen.id}
              screen={screen}
              index={index}
              isSelected={selectedScreenId === screen.id}
              zoom={zoom}
              canDrag={canDrag}
              onSelect={() => setSelectedScreenId(screen.id)}
              onFileSelect={(e) => handleFileSelect(screen.id, e)}
              updateScreen={updateScreen}
            />
          ))}
        </div>
      )}
    </div>
  );
};
