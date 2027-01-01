import { useConfig, type ScreenConfig } from '../store/ConfigContext';
import { createScreen } from '../store/screenFactory';
import { DEVICES } from '../shared/layout';
import { presetValues, type LayoutPresetId } from '../shared/layoutPresets';
import { acceptedSizesText } from '../utils/imageValidation';
import { ScreenArtwork } from './ScreenArtwork';

const INK = '#16191b';
const PENCIL = '#9fd8ec';
const YELLOW = '#ffd23f';

const appScreen = (content: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1320" height="2868" viewBox="0 0 1320 2868"><rect width="1320" height="2868" fill="#fff"/>${content}</svg>`)}`;

const rect = (x: number, y: number, w: number, h: number, fill: string, r = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;

/** A photo library with two pictures picked. */
const photos = appScreen(Array.from({ length: 15 }, (_, i) => {
  const x = 60 + (i % 3) * 410, y = 340 + Math.floor(i / 3) * 500;
  const picked = i === 1 || i === 3;
  return rect(x, y, 380, 470, picked ? INK : ['#dfe2e4', '#c9ced1', '#eceeef'][(i * 2) % 3])
    + (picked ? `<circle cx="${x + 190}" cy="${y + 235}" r="92" fill="${YELLOW}"/><path d="M${x + 148} ${y + 238}l30 32 56-62" stroke="${INK}" stroke-width="22" fill="none"/>` : '');
}).join(''));

/** A colour picker: one big swatch, and smaller ones below. */
const colours = appScreen(
  rect(80, 340, 1160, 900, PENCIL)
  + `<path d="M420 1010l240-470 240 470M505 850h310" stroke="${INK}" stroke-width="70" fill="none"/>`
  + [INK, YELLOW, '#d8452e', '#2f7d5b', '#dfe2e4', PENCIL].map((c, i) => rect(80 + (i % 3) * 400, 1320 + Math.floor(i / 3) * 400, 360, 360, c)).join(''),
);

/** A download list, one folder per language. */
const folders = appScreen([PENCIL, YELLOW, '#d8452e', '#2f7d5b'].map((c, i) => {
  const y = 380 + i * 400;
  return `<path d="M90 ${y}h130l50 50h170v230H90z" fill="${c}"/>` + rect(520, y + 70, 620 - i * 70, 56, INK) + rect(520, y + 170, 400, 40, '#c9ced1');
}).join(''));

const FRAMES: { step: 1 | 2 | 3; layout: LayoutPresetId; image: string; background: string; text: string }[] = [
  { step: 1, layout: 'classic', image: photos, background: PENCIL, text: INK },
  { step: 2, layout: 'tiltRight', image: colours, background: YELLOW, text: INK },
  { step: 3, layout: 'hero', image: folders, background: INK, text: '#ffffff' },
];

const TYPOGRAPHY = { title: '', subtitle: '' };

/**
 * Start page: the three steps told the way Storyframe tells them, as App Store screenshots
 * rendered by the same component as the user's own.
 */
export const EmptyState = ({ areaHeight }: { areaHeight: number }) => {
  const { addScreen, activeDeviceType, t } = useConfig();
  const spec = DEVICES.iPhone;
  const height = Math.round(Math.max(190, Math.min(420, areaHeight * 0.44)));
  const scale = height / spec.height;

  return (
    <div className="start">
      <ol className="start-frames">
        {FRAMES.map(({ step, layout, image, background, text }) => {
          const screen: ScreenConfig = {
            ...createScreen('iPhone', TYPOGRAPHY, image),
            ...presetValues('iPhone', layout),
            id: `start-${step}`,
            title: t(`canvas.step${step}.title`),
            titleSize: Math.round(spec.layout.defaultTitleSize * 1.15),
            titleColor: text,
            bgType: 'color',
            bgColor: background,
          };
          return (
            <li key={step} style={{ width: spec.width * scale, height }}>
              <ScreenArtwork screen={screen} device="iPhone" idPrefix="start-" style={{ transform: `scale(${scale})`, transformOrigin: 'top left', pointerEvents: 'none' }} />
            </li>
          );
        })}
      </ol>
      <div className="start-text">
        <h2>{t('canvas.empty.title')}</h2>
        <p>{t('canvas.empty.desc')}</p>
        <div className="start-actions">
          <label htmlFor="batch-import-input" className="primary-btn-label large">{t('canvas.empty.upload')}</label>
          <button className="secondary-btn large" onClick={addScreen}>{t('canvas.empty.button')}</button>
        </div>
        <p className="hint">{t(`device.${activeDeviceType}`)}: {t('content.sizeHint', { size: acceptedSizesText(activeDeviceType) })}</p>
      </div>
    </div>
  );
};
