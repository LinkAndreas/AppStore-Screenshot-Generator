import { useConfig } from '../store/ConfigContext';

export const ProcessingOverlay = () => {
  const { isProcessing, processingMessage, t } = useConfig();

  if (!isProcessing) return null;

  return (
    <div className="overlay" style={{ zIndex: 9999 }} role="status" aria-live="polite">
      <div className="sheet notice">
        <h3 className="sheet-title">{t('processing.title')}</h3>
        <p className="sheet-body muted">{processingMessage || t('processing.message')}</p>
        <div className="progress-bar" />
      </div>
    </div>
  );
};
