import { useConfig } from '../store/ConfigContext';
import { SCREEN_DIMENSIONS } from '../constants';
import { ZoomIn, ZoomOut, Maximize } from 'lucide-react';

export const ZoomControls = () => {
  const { canvasZoom, setCanvasZoom, activeDeviceType } = useConfig();

  const handleZoomOut = () => {
    setCanvasZoom(prev => Math.max(0.1, Math.round((prev - 0.1) * 10) / 10));
  };

  const handleZoomIn = () => {
    setCanvasZoom(prev => Math.min(2.0, Math.round((prev + 0.1) * 10) / 10));
  };

  const handleFill = () => {
    const canvasArea = document.querySelector('.canvas-area');
    if (!canvasArea) return;
    // The artwork is a quarter of its pixel size at 100%; keep room for the padding and the caption.
    const artworkHeight = SCREEN_DIMENSIONS[activeDeviceType].height * 0.25;
    setCanvasZoom(Math.min(2.0, Math.max(0.15, (canvasArea.clientHeight - 130) / artworkHeight)));
  };

  return (
    <div className="zoom-controls">
      <button onClick={handleFill} title="Fit Height to Screen" style={{ width: 'auto', padding: '0 8px' }}>
        <Maximize size={14} />
      </button>

      <div className="zoom-divider" />

      <button onClick={handleZoomOut} title="Zoom Out">
        <ZoomOut size={16} />
      </button>
      <div className="zoom-level" title="Current Zoom">
        {Math.round(canvasZoom * 100)}%
      </div>
      <button onClick={handleZoomIn} title="Zoom In">
        <ZoomIn size={16} />
      </button>
    </div>
  );
};
