import type { MapEffects } from './mapPalette';

interface Props {
  id: string;
  width: number;
  height: number;
  /** Taille d'une unité de carte en pixels de l'image. */
  unit: number;
  effects: MapEffects;
}

const SHORE_BLUR_RATIO = 3;
/** Un flou d'écart-type σ coupé à 21 % d'opacité élargit la forme d'environ 0,8 σ : 1,25 σ pour la largeur voulue. */
const SHORE_SPREAD = 1.25;
const SHADOW_OFFSET = { x: 3, y: 4 };
const SHADOW_BLUR = 4;
const GRAIN_FREQUENCY = 0.35;

/** Côtes arrondies, liseré le long du rivage et ombre portée : appliqués au terrain seulement. */
export function TerrainFilter({ id, width, height, unit, effects }: Props) {
  const pad = 20 * unit;
  return (
    <filter id={id} filterUnits="userSpaceOnUse" x={-pad} y={-pad} width={width + pad * 2} height={height + pad * 2} colorInterpolationFilters="sRGB">
      <feGaussianBlur in="SourceGraphic" stdDeviation={effects.smooth * unit} result="soft" />
      <feComponentTransfer in="soft" result="crisp">
        <feFuncA type="linear" slope={12} intercept={-5.5} />
      </feComponentTransfer>
      <feGaussianBlur in="SourceGraphic" stdDeviation={effects.shoreWidth * unit * SHORE_SPREAD} result="wide" />
      <feComponentTransfer in="wide" result="grown">
        <feFuncA type="linear" slope={12} intercept={-2.5} />
      </feComponentTransfer>
      <feFlood floodColor={effects.shoreColor} floodOpacity={effects.shoreOpacity} />
      <feComposite in2="grown" operator="in" result="shore" />
      <feGaussianBlur in="shore" stdDeviation={(effects.shoreWidth * unit) / SHORE_BLUR_RATIO} result="shoreSoft" />
      {effects.shadow > 0 && <feDropShadow in="crisp" dx={SHADOW_OFFSET.x * unit} dy={SHADOW_OFFSET.y * unit} stdDeviation={SHADOW_BLUR * unit} floodColor="#000" floodOpacity={effects.shadow} result="lifted" />}
      <feMerge>
        <feMergeNode in="shoreSoft" />
        <feMergeNode in={effects.shadow > 0 ? 'lifted' : 'crisp'} />
      </feMerge>
    </filter>
  );
}

/** Grain de papier : un bruit brun très léger posé sur toute la carte. */
export function GrainFilter({ id, width, height, unit }: Omit<Props, 'effects'>) {
  return (
    <filter id={id} filterUnits="userSpaceOnUse" x={0} y={0} width={width} height={height} colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency={GRAIN_FREQUENCY / unit} numOctaves={3} seed={7} />
      <feColorMatrix type="matrix" values="0 0 0 0 0.24  0 0 0 0 0.17  0 0 0 0 0.09  1.6 0 0 0 -0.45" />
    </filter>
  );
}
