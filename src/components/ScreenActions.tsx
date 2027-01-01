import { ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';
import { useConfig } from '../store/ConfigContext';

/** Phones: reorder and delete the screen in view. Dragging thumbnails needs a mouse. */
export const ScreenActions = () => {
  const { screens, selectedScreenId, reorderScreens, removeScreen, setSelectedScreenId, t } = useConfig();
  const index = screens.findIndex(s => s.id === selectedScreenId);
  if (index < 0) return null;

  const remove = () => {
    const neighbour = screens[index + 1] ?? screens[index - 1];
    removeScreen(screens[index].id);
    setSelectedScreenId(neighbour?.id ?? null);
  };

  return (
    <div className="screen-actions">
      <button className="icon-btn" aria-label={t('screen.earlier')} disabled={index === 0} onClick={() => reorderScreens(index, index - 1)}>
        <ChevronLeft size={22} />
      </button>
      <span>{t('canvas.screenLabel', { n: String(index + 1) })}</span>
      <button className="icon-btn" aria-label={t('screen.later')} disabled={index === screens.length - 1} onClick={() => reorderScreens(index, index + 1)}>
        <ChevronRight size={22} />
      </button>
      <button className="icon-btn delete" aria-label={t('screen.delete')} onClick={remove}>
        <Trash2 size={19} />
      </button>
    </div>
  );
};
