import { Fragment } from 'react';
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
const TEXTURE_FREQUENCY = 0.006;
const RELIEF_BLUR = 3;
const RELIEF_SCALE = 7;
const RING_DISTANCES = [14];
const RING_WIDTH = 1.4;
/** Un flou d'écart-type σ coupé à 21 % d'opacité élargit la forme d'environ 0,8 σ. */
const SPREAD_PER_DISTANCE = 1.25;

const HEIGHT_BLUR = 11;
const HEIGHT_RELIEF = 9;
/** Paliers d'altitude : mer, plaine, montagne, neige (quatre quarts de l'échelle). */
const HEIGHT_LEVELS = ['sea', 'land', 'mountain', 'snow'] as const;

const channelOf = (hex: string, index: number) => parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16) / 255;

interface HeightProps {
  id: string;
  width: number;
  height: number;
  unit: number;
  terrain: Record<(typeof HEIGHT_LEVELS)[number], string>;
}

/** Transforme des traits blancs (monter) et noirs (creuser) en terrain : flou, paliers de couleur, puis éclairage des pentes. */
export function HeightFilter({ id, width, height, unit, terrain }: HeightProps) {
  const table = (channel: number) => HEIGHT_LEVELS.map((level) => channelOf(terrain[level], channel).toFixed(3)).join(' ');
  return (
    <filter id={id} filterUnits="userSpaceOnUse" x={0} y={0} width={width} height={height} colorInterpolationFilters="sRGB">
      <feGaussianBlur in="SourceGraphic" stdDeviation={HEIGHT_BLUR * unit} />
      <feColorMatrix type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  1 0 0 0 0" result="gray" />
      <feComponentTransfer in="gray" result="bands">
        <feFuncR type="discrete" tableValues={table(0)} />
        <feFuncG type="discrete" tableValues={table(1)} />
        <feFuncB type="discrete" tableValues={table(2)} />
        <feFuncA type="discrete" tableValues="0 1 1 1" />
      </feComponentTransfer>
      <feDiffuseLighting in="gray" surfaceScale={HEIGHT_RELIEF * unit} diffuseConstant={1.18} lightingColor="white" result="light">
        <feDistantLight azimuth={225} elevation={58} />
      </feDiffuseLighting>
      <feComposite in="bands" in2="light" operator="arithmetic" k1={1} k2={0} k3={0} k4={0} />
    </filter>
  );
}

/** Côtes arrondies, liseré le long du rivage et ombre portée : appliqués au terrain seulement. */
function baseOf(effects: MapEffects): string {
  if (effects.relief > 0) return 'shaded';
  return effects.texture > 0 ? 'textured' : 'crisp';
}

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
      {effects.shadow > 0 && (
        <>
          <feGaussianBlur in="crisp" stdDeviation={SHADOW_BLUR * unit} result="shadowBlur" />
          <feOffset in="shadowBlur" dx={SHADOW_OFFSET.x * unit} dy={SHADOW_OFFSET.y * unit} result="shadowShift" />
          <feFlood floodColor="black" floodOpacity={effects.shadow} />
          <feComposite in2="shadowShift" operator="in" result="shadowFill" />
        </>
      )}
      {effects.texture > 0 && (
        <>
          <feTurbulence type="fractalNoise" baseFrequency={TEXTURE_FREQUENCY / unit} numOctaves={4} seed={3} result="mottle" />
          <feColorMatrix in="mottle" type="matrix" values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0 1`} result="mottleBase" />
          <feColorMatrix in="mottle" type="matrix" values={`${effects.texture * 0.5} 0 0 0 ${1 - effects.texture * 0.28}  ${effects.texture * 0.5} 0 0 0 ${1 - effects.texture * 0.28}  ${effects.texture * 0.5} 0 0 0 ${1 - effects.texture * 0.28}  0 0 0 0 1`} result="mottleGray" />
          <feComposite in="mottleGray" in2="crisp" operator="in" result="mottleLand" />
          <feBlend in="crisp" in2="mottleLand" mode="multiply" result="textured" />
        </>
      )}
      {effects.relief > 0 && (
        <>
          <feGaussianBlur in="crisp" stdDeviation={RELIEF_BLUR * unit} result="height" />
          <feDiffuseLighting in="height" surfaceScale={RELIEF_SCALE * effects.relief} diffuseConstant={1.15} lightingColor="white" result="lit">
            <feDistantLight azimuth={225} elevation={58} />
          </feDiffuseLighting>
          <feComposite in="lit" in2="crisp" operator="in" result="litLand" />
          <feBlend in={effects.texture > 0 ? 'textured' : 'crisp'} in2="litLand" mode="multiply" result="shaded" />
        </>
      )}
      {effects.rings > 0 &&
        RING_DISTANCES.map((distance, index) => (
          <Fragment key={distance}>
            <feGaussianBlur in="SourceGraphic" stdDeviation={distance * unit * SPREAD_PER_DISTANCE} result={`outer${index}`} />
            <feComponentTransfer in={`outer${index}`} result={`outerShape${index}`}>
              <feFuncA type="linear" slope={12} intercept={-2.5} />
            </feComponentTransfer>
            <feGaussianBlur in="SourceGraphic" stdDeviation={(distance - RING_WIDTH) * unit * SPREAD_PER_DISTANCE} result={`inner${index}`} />
            <feComponentTransfer in={`inner${index}`} result={`innerShape${index}`}>
              <feFuncA type="linear" slope={12} intercept={-2.5} />
            </feComponentTransfer>
            <feComposite in={`outerShape${index}`} in2={`innerShape${index}`} operator="out" result={`ringShape${index}`} />
            <feFlood floodColor={effects.shoreColor} floodOpacity={effects.rings / (index + 1)} />
            <feComposite in2={`ringShape${index}`} operator="in" result={`ring${index}`} />
          </Fragment>
        ))}
      <feMerge>
        {effects.rings > 0 && RING_DISTANCES.map((distance, index) => <feMergeNode key={distance} in={`ring${index}`} />)}
        <feMergeNode in="shoreSoft" />
        {effects.shadow > 0 && <feMergeNode in="shadowFill" />}
        <feMergeNode in={baseOf(effects)} />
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
