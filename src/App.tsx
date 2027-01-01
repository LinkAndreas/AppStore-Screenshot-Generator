import { LeftSidebar } from './components/LeftSidebar';
import { RightSidebar } from './components/RightSidebar';
import { CanvasRenderer } from './components/CanvasRenderer';
import { BottomBar } from './components/BottomBar';
import { ZoomControls } from './components/ZoomControls';
import { ProcessingOverlay } from './components/ProcessingOverlay';
import { ErrorToast } from './components/ErrorToast';
import { WhatsNew } from './components/WhatsNew';
import { useConfig } from './store/ConfigContext';
import { Settings, Image as ImageIcon, Palette } from 'lucide-react';

import { useIsMobile } from './hooks/useIsMobile';
import { TopBar } from './components/TopBar';
import { ScreenActions } from './components/ScreenActions';
import type React from 'react';

function App() {
  const { mobileTab, setMobileTab, mobileSheetHeight, screens, selectedScreenId, setSelectedScreenId, t } = useConfig();
  const isMobile = useIsMobile();

  // Style needs a screen: without one the tab is off, and opening it picks the first if none is selected.
  const hasScreens = screens.length > 0;
  const tab = mobileTab === 'customize' && !hasScreens ? 'editor' : mobileTab;
  const openStyle = () => {
    if (!screens.some(s => s.id === selectedScreenId)) setSelectedScreenId(screens[0].id);
    setMobileTab('customize');
  };

  return (
    <div 
      className={`layout mobile-tab-${tab}`}
      style={{ '--sheet-height': `${mobileSheetHeight}dvh` } as React.CSSProperties}
    >
      {isMobile && <TopBar />}
      <LeftSidebar />
      {/* On phones Project covers the canvas instead of replacing it: exports read the screens from it. */}
      <main className="main-content" inert={isMobile && tab === 'setup'}>
        <CanvasRenderer />
        {!isMobile && hasScreens && <ZoomControls />}
        {isMobile && tab !== 'customize' && <ScreenActions />}
        <BottomBar />
      </main>
      {(!isMobile || tab === 'customize') && <RightSidebar />}
      <ProcessingOverlay />
      <ErrorToast />
      <WhatsNew />

      <nav className="mobile-nav">
        <button 
          className={tab === 'setup' ? 'active' : ''} 
          onClick={() => setMobileTab('setup')}
        >
          <Settings size={22} />
          <span>{t('nav.setup')}</span>
        </button>
        <button 
          className={tab === 'editor' ? 'active' : ''} 
          onClick={() => setMobileTab('editor')}
        >
          <ImageIcon size={22} />
          <span>{t('nav.editor')}</span>
        </button>
        <button 
          className={tab === 'customize' ? 'active' : ''} 
          disabled={!hasScreens}
          onClick={openStyle}
        >
          <Palette size={22} />
          <span>{t('nav.customize')}</span>
        </button>
      </nav>
    </div>
  );
}

export default App;
