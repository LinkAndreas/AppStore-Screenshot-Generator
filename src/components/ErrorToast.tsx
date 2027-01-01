import { useConfig } from '../store/ConfigContext';

export const ErrorToast = () => {
  const { appError, setAppError, t } = useConfig();

  if (!appError) return null;

  return (
    <div className="overlay" style={{ zIndex: 99999 }} onClick={() => setAppError(null)}>
      <div
        className="sheet notice"
        role="alertdialog"
        aria-labelledby="error-title"
        
        onClick={e => e.stopPropagation()}
      >
        <h2 id="error-title" className="sheet-title">{t('error.title')}</h2>
        <p className="sheet-body">{appError}</p>
        <button className="primary" onClick={() => setAppError(null)} autoFocus>
          {t('error.dismiss')}
        </button>
      </div>
    </div>
  );
};
