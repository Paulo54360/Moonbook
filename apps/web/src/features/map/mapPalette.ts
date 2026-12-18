import type { FogStyle, MapStyle } from '@moonbook/shared';
import type { PathStyle, Terrain } from './drawingTypes';
import { colors } from '../../design/tokens';

type PathPaint = { color: string; dash?: string; widthFactor: number };

/** Effets de rendu du terrain, en unités de carte (1 unité = 1/1000 du plus grand côté). */
export interface MapEffects {
  /** Arrondi des côtes. */
  smooth: number;
  shoreColor: string;
  shoreOpacity: number;
  shoreWidth: number;
  /** Ombre portée du relief, 0 = aucune. */
  shadow: number;
  /** Intensité du grain de papier, 0 = aucun. */
  grain: number;
  /** Irrégularité des contours, en unités de carte : 0 = traits du pinceau tels quels. */
  wobble: number;
  /** Variations de teinte à l'intérieur des terres, 0 = aplat. */
  texture: number;
  /** Relief éclairé par le nord-ouest, 0 = plat. */
  relief: number;
  /** Opacité des traits d'eau parallèles aux côtes, 0 = aucun. */
  rings: number;
}

export interface MapPalette {
  terrain: Record<Terrain, string>;
  /** Encre des traits et des textes ; le halo la sépare du fond, quelle que soit la terre dessous. */
  ink: string;
  halo: string;
  pin: string;
  paths: Record<PathStyle, PathPaint>;
  effects: MapEffects;
}

/** Mer sombre, terres claires : chaque terre garde au moins 3:1 face à la mer. */
const night: MapPalette = {
  terrain: { sea: '#22302f', land: '#8a7752', mountain: '#a08a6a', forest: '#5e8046', desert: '#b59a5e', snow: '#d8d2c6' },
  ink: '#f3ede0',
  halo: '#141a19',
  pin: '#cbbd9f',
  paths: {
    river: { color: '#9bd0e0', widthFactor: 1.2 },
    road: { color: '#e2d6bd', widthFactor: 0.8 },
    trail: { color: '#cbbd9f', dash: '6 6', widthFactor: 0.6 },
    border: { color: '#f0a07c', dash: '14 6 3 6', widthFactor: 0.7 },
  },
  effects: { smooth: 4, shoreColor: '#9fc0bb', shoreOpacity: 0.35, shoreWidth: 5, shadow: 0.45, grain: 0, texture: 0.5, relief: 0.5, rings: 0, wobble: 14 },
};

/** Parchemin : mer bleu-vert, terres crème, encre brune. */
const parchment: MapPalette = {
  terrain: { sea: '#7fa7ad', land: '#efe0b6', mountain: '#c7b085', forest: '#9fb878', desert: '#e6cf96', snow: '#f7f3e8' },
  ink: '#3a2c1d',
  halo: '#f6eedb',
  pin: '#7a2e1d',
  paths: {
    river: { color: '#3f7ea0', widthFactor: 1.2 },
    road: { color: '#7a5a35', widthFactor: 0.8 },
    trail: { color: '#8d6f4a', dash: '6 6', widthFactor: 0.6 },
    border: { color: '#9c3b22', dash: '14 6 3 6', widthFactor: 0.7 },
  },
  effects: { smooth: 4, shoreColor: '#f6efdc', shoreOpacity: 0.8, shoreWidth: 6, shadow: 0.3, grain: 0.12, texture: 0.7, relief: 0.4, rings: 0.35, wobble: 16 },
};

/** Carte ancienne : papier vieilli, côtes tracées à l'encre. */
const ancient: MapPalette = {
  terrain: { sea: '#c4ad7f', land: '#f0e4c0', mountain: '#d9c498', forest: '#c5b684', desert: '#e4d09b', snow: '#f8f2df' },
  ink: '#3b2a18',
  halo: '#f1e6c6',
  pin: '#7a2a18',
  paths: {
    river: { color: '#4f7a90', widthFactor: 1.2 },
    road: { color: '#6b4a28', widthFactor: 0.8 },
    trail: { color: '#7d5e3a', dash: '6 6', widthFactor: 0.6 },
    border: { color: '#8a2f1c', dash: '14 6 3 6', widthFactor: 0.7 },
  },
  effects: { smooth: 3.5, shoreColor: '#3b2a18', shoreOpacity: 0.75, shoreWidth: 1.6, shadow: 0, grain: 0.22, texture: 0.9, relief: 0.25, rings: 0.4, wobble: 18 },
};

export const MAP_STYLES: Record<MapStyle, MapPalette> = { night, parchment, ancient };
export const DEFAULT_MAP_STYLE: MapStyle = 'night';

export function paletteOf(style: MapStyle | undefined): MapPalette {
  return MAP_STYLES[style ?? DEFAULT_MAP_STYLE];
}

export const FOG_FILLS: Record<FogStyle, { color: string; opacity: number }> = {
  cloud: { color: '#cfc6b8', opacity: 0.92 },
  parchment: { color: '#d8c7a4', opacity: 0.96 },
  night: { color: colors['surface-base'], opacity: 0.97 },
};

export const REGION_COLORS = ['#d9975b', '#8fa38a', '#a58fb0', '#7f9fb5', '#c2a35d', '#b5807a'];
