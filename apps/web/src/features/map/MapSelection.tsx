import { useTranslation } from 'react-i18next';
import { Button } from '../../components/Button';
import type { DrawItem, PathStyle, SculptMode, Terrain } from './drawingTypes';

const TERRAINS: Terrain[] = ['sea', 'land', 'mountain', 'forest', 'desert', 'snow'];
const PATHS: PathStyle[] = ['river', 'road', 'trail'];
const SCULPT_MODES: SculptMode[] = ['raise', 'lower'];
const STAMP_BASE_SIZE = 40;

interface Props {
  item?: DrawItem;
  /** Taille d'une unité de réglage, en pixels de la carte (comme pour les outils). */
  unit: number;
  onChange: (next: DrawItem, merge: string) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  /** Présent quand l'élément est un hameau dessiné : le transformer en lieu avec fiche. */
  onMakePlace?: () => void;
}

function Range({ label, value, min, max, step = 1, onChange }: { label: string; value: number; min: number; max: number; step?: number; onChange: (value: number) => void }) {
  return (
    <label className="map-options__range">
      <span>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

function Choices<T extends string>({ label, values, current, text, onPick }: { label: string; values: T[]; current: T; text: (value: T) => string; onPick: (value: T) => void }) {
  return (
    <div className="choices" role="radiogroup" aria-label={label}>
      {values.map((value) => (
        <button key={value} type="button" role="radio" aria-checked={current === value} className={`choice terrain-swatch terrain-swatch--${value}`} onClick={() => onPick(value)}>
          {text(value)}
        </button>
      ))}
    </div>
  );
}

function ItemOptions({ item, unit, onChange }: Pick<Props, 'unit' | 'onChange'> & { item: DrawItem }) {
  const { t } = useTranslation();
  switch (item.kind) {
    case 'stamp':
      return (
        <>
          <Range label={t('map.tools.size')} min={6} max={160} value={Math.round((item.scale / unit) * STAMP_BASE_SIZE)} onChange={(size) => onChange({ ...item, scale: (size / STAMP_BASE_SIZE) * unit }, 'size')} />
          <Range label={t('map.tools.rotation')} min={0} max={359} value={item.rotation} onChange={(rotation) => onChange({ ...item, rotation }, 'rotation')} />
        </>
      );
    case 'path':
      return (
        <>
          <div className="choices" role="radiogroup" aria-label={t('map.tools.path')}>
            {PATHS.map((style) => (
              <button key={style} type="button" role="radio" aria-checked={item.style === style} className="choice" onClick={() => onChange({ ...item, style }, 'style')}>
                {t(`map.pathStyles.${style}`)}
              </button>
            ))}
          </div>
          <Range label={t('map.tools.width')} min={2} max={60} value={Math.round(item.width / unit)} onChange={(width) => onChange({ ...item, width: width * unit }, 'width')} />
        </>
      );
    case 'label':
      return <Range label={t('map.tools.size')} min={8} max={160} value={Math.round(item.size / unit)} onChange={(size) => onChange({ ...item, size: size * unit }, 'size')} />;
    case 'brush':
      return item.terrain === 'erase' ? null : (
        <>
          <Choices label={t('map.tools.brush')} values={TERRAINS} current={item.terrain} text={(terrain) => t(`map.terrains.${terrain}`)} onPick={(terrain) => onChange({ ...item, terrain }, 'terrain')} />
          <Range label={t('map.tools.size')} min={6} max={160} value={Math.round(item.size / unit)} onChange={(size) => onChange({ ...item, size: size * unit }, 'size')} />
          <Range label={t('map.tools.opacity')} min={0.2} max={1} step={0.1} value={item.opacity} onChange={(opacity) => onChange({ ...item, opacity }, 'opacity')} />
        </>
      );
    case 'height':
      return (
        <>
          <Choices label={t('map.tools.sculpt')} values={SCULPT_MODES} current={item.mode} text={(mode) => t(`map.sculptModes.${mode}`)} onPick={(mode) => onChange({ ...item, mode }, 'mode')} />
          <Range label={t('map.tools.size')} min={6} max={160} value={Math.round(item.size / unit)} onChange={(size) => onChange({ ...item, size: size * unit }, 'size')} />
        </>
      );
    case 'fill':
      return (
        <>
          <Choices label={t('map.tools.fill')} values={TERRAINS} current={item.terrain} text={(terrain) => t(`map.terrains.${terrain}`)} onPick={(terrain) => onChange({ ...item, terrain }, 'terrain')} />
          <Range label={t('map.tools.opacity')} min={0.2} max={1} step={0.1} value={item.opacity} onChange={(opacity) => onChange({ ...item, opacity }, 'opacity')} />
        </>
      );
  }
}

/** Réglages de l'élément sélectionné : taille, rotation, terrain, doublon, suppression. */
export function MapSelection({ item, unit, onChange, onDuplicate, onDelete, onMakePlace }: Props) {
  const { t } = useTranslation();
  if (!item) return <p className="map-hint muted">{t('map.selection.hint')}</p>;
  return (
    <div className="map-options">
      <ItemOptions item={item} unit={unit} onChange={onChange} />
      {onMakePlace && (
        <Button variant="secondary" onClick={onMakePlace}>
          {t('map.selection.makePlace')}
        </Button>
      )}
      <Button variant="quiet" onClick={onDuplicate}>
        {t('map.selection.duplicate')}
      </Button>
      <Button variant="quiet" onClick={onDelete}>
        {t('map.selection.remove')}
      </Button>
    </div>
  );
}
