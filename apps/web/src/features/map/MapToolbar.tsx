import { useTranslation } from 'react-i18next';
import { IconButton } from '../../components/Button';
import { Icon, type IconName } from '../../components/Icon';
import type { PathStyle, SculptMode, Terrain } from './drawingTypes';
import type { Tool, ToolSettings } from './useMapTools';
import { STAMPS } from './stamps';

const DRAW: { tool: Tool; icon: IconName }[] = [
  { tool: 'select', icon: 'select' },
  { tool: 'brush', icon: 'brush' },
  { tool: 'sculpt', icon: 'sculpt' },
  { tool: 'fill', icon: 'fill' },
  { tool: 'eraser', icon: 'eraser' },
  { tool: 'stamp', icon: 'stamp' },
  { tool: 'path', icon: 'path' },
  { tool: 'label', icon: 'label' },
  { tool: 'region', icon: 'region' },
  { tool: 'measure', icon: 'ruler' },
];
const TERRAINS: Terrain[] = ['sea', 'land', 'mountain', 'forest', 'desert', 'snow'];
const PATHS: PathStyle[] = ['river', 'road', 'trail'];
const SCULPT_MODES: SculptMode[] = ['raise', 'lower'];

interface Props {
  tool: Tool;
  onTool: (tool: Tool) => void;
  wide: boolean;
  settings: ToolSettings;
  onSettings: (settings: ToolSettings) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  fogOpen: boolean;
  onFog: () => void;
}

function ToolOptions({ tool, settings, onSettings }: Pick<Props, 'tool' | 'settings' | 'onSettings'>) {
  const { t, i18n } = useTranslation();
  const set = (changes: Partial<ToolSettings>) => onSettings({ ...settings, ...changes });
  const lang = i18n.language.startsWith('en') ? 'en' : 'fr';
  const painting = tool === 'brush' || tool === 'fill';
  const sized = ['brush', 'sculpt', 'eraser', 'stamp', 'path', 'fogReveal', 'fogHide'].includes(tool);
  return (
    <div className="map-options">
      {painting && (
        <div className="choices" role="radiogroup" aria-label={t('map.tools.brush')}>
          {TERRAINS.map((terrain) => (
            <button key={terrain} type="button" role="radio" aria-checked={settings.terrain === terrain} className={`choice terrain-swatch terrain-swatch--${terrain}`} onClick={() => set({ terrain })}>
              {t(`map.terrains.${terrain}`)}
            </button>
          ))}
        </div>
      )}
      {tool === 'sculpt' && (
        <div className="choices" role="radiogroup" aria-label={t('map.tools.sculpt')}>
          {SCULPT_MODES.map((mode) => (
            <button key={mode} type="button" role="radio" aria-checked={settings.sculpt === mode} className="choice" onClick={() => set({ sculpt: mode })}>
              {t(`map.sculptModes.${mode}`)}
            </button>
          ))}
        </div>
      )}
      {tool === 'path' && (
        <div className="choices" role="radiogroup" aria-label={t('map.tools.path')}>
          {PATHS.map((style) => (
            <button key={style} type="button" role="radio" aria-checked={settings.pathStyle === style} className="choice" onClick={() => set({ pathStyle: style })}>
              {t(`map.pathStyles.${style}`)}
            </button>
          ))}
        </div>
      )}
      {tool === 'stamp' && (
        <div className="stamp-picker" role="radiogroup" aria-label={t('map.tools.stamp')}>
          {STAMPS.map((stamp) => (
            <button key={stamp.id} type="button" role="radio" aria-checked={settings.stamp === stamp.id} aria-label={stamp.label[lang]} title={stamp.label[lang]} className="stamp-picker__item" onClick={() => set({ stamp: stamp.id })}>
              <svg viewBox="0 0 40 40" width="28" height="28" aria-hidden="true">
                <path d={stamp.path} />
              </svg>
            </button>
          ))}
        </div>
      )}
      {sized && (
        <label className="map-options__range">
          <span>{t('map.tools.size')}</span>
          <input type="range" min={6} max={160} value={settings.size} onChange={(e) => set({ size: Number(e.target.value) })} />
        </label>
      )}
      {painting && (
        <label className="map-options__range">
          <span>{t('map.tools.opacity')}</span>
          <input type="range" min={0.2} max={1} step={0.1} value={settings.opacity} onChange={(e) => set({ opacity: Number(e.target.value) })} />
        </label>
      )}
    </div>
  );
}

/** Barre d'outils de la carte ; l'édition fine n'apparaît que sur grand écran (Story 4.6). */
export function MapToolbar(props: Props) {
  const { t } = useTranslation();
  const { tool, onTool, wide } = props;
  const toggle = (next: Tool) => onTool(tool === next ? 'pan' : next);
  return (
    <div className="map-toolbar-wrap">
      <div className="map-toolbar" role="toolbar" aria-label={t('map.title')}>
        <IconButton className="icon-btn--captioned" label={t('map.tools.pan')} aria-pressed={tool === 'pan'} onClick={() => onTool('pan')}>
          <Icon name="hand" />
          <span>{t('map.toolShort.pan')}</span>
        </IconButton>
        <IconButton className="icon-btn--captioned" label={t('map.placePin')} aria-pressed={tool === 'place'} onClick={() => toggle('place')}>
          <Icon name="pin" />
          <span>{t('map.toolShort.place')}</span>
        </IconButton>
        {wide &&
          DRAW.map(({ tool: item, icon }) => (
            <IconButton key={item} className="icon-btn--captioned" label={t(`map.tools.${item}`)} aria-pressed={tool === item} onClick={() => toggle(item)}>
              <Icon name={icon} />
              <span>{t(`map.toolShort.${item}`)}</span>
            </IconButton>
          ))}
        <IconButton className="icon-btn--captioned" label={t('map.fog')} aria-pressed={props.fogOpen} onClick={props.onFog}>
          <Icon name="eye" />
          <span>{t('map.toolShort.fog')}</span>
        </IconButton>
        {wide && (
          <>
            <span className="map-toolbar__sep" aria-hidden="true" />
            <IconButton label={t('map.tools.undo')} disabled={!props.canUndo} onClick={props.onUndo}>
              <Icon name="undo" />
            </IconButton>
            <IconButton label={t('map.tools.redo')} disabled={!props.canRedo} onClick={props.onRedo}>
              <Icon name="redo" />
            </IconButton>
          </>
        )}
      </div>
      {tool !== 'pan' && tool !== 'select' && tool !== 'measure' && tool !== 'place' && <ToolOptions tool={tool} settings={props.settings} onSettings={props.onSettings} />}
    </div>
  );
}
