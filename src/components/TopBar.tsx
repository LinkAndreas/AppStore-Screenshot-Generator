import { Moon, Sun } from 'lucide-react';
import { useConfig } from '../store/ConfigContext';
import { APP_NAME } from '../brand';
import { BrandMark } from './BrandMark';
import { ExportControl } from './ExportControl';

/** Phones: what is being edited (tap to change it in Project), the theme and the export. */
export const TopBar = () => {
  const { activeDeviceType, localizations, activeLocalizationId, mobileTab, setMobileTab, theme, toggleTheme, t } = useConfig();
  const language = localizations.find(l => l.id === activeLocalizationId)?.name ?? activeLocalizationId;
  const themeLabel = theme === 'dark' ? t('theme.light') : t('theme.dark');

  return (
    <header className="topbar">
      <BrandMark size={32} />
      {mobileTab === 'setup' ? (
        <h1 className="topbar-name">{APP_NAME}</h1>
      ) : (
        <button className="topbar-context" onClick={() => setMobileTab('setup')}>
          <strong>{t(`device.${activeDeviceType}`)}</strong>
          <span>{language}</span>
        </button>
      )}
      <button className="icon-btn" onClick={toggleTheme} aria-label={themeLabel}>
        {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
      </button>
      <ExportControl compact />
    </header>
  );
};
