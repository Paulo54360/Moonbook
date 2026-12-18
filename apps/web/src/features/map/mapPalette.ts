import type { FogStyle, MapStyle } from '@moonbook/shared';
import type { PathStyle, Terrain } from './drawingTypes';
import { colors } from '../../design/tokens';

/** `dash` est exprimé en largeurs de trait : le motif garde sa forme quelle que soit l'épaisseur. */
type PathPaint = { color: string; dash?: string; widthFactor: number; cap: 'round' | 'butt' };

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
  /** Nombre de symboles de relief dessinés pour chaque montagne posée : 1 = un seul. */
  cluster: number;
  /** Opacité des taches de vieillissement (eau, rousseurs) sur toute la carte, 0 = aucune. */
  stains: number;
  /** Opacité des hachures d'encre qui bordent les côtes côté mer, 0 = aucune. */
  hatch: number;
}

export interface MapPalette {
  /** Remplissage des symboles de relief quand ils sont groupés en massifs denses. */
  glyph?: string;
  /** Police des noms de lieux, à la place de l'italique par défaut. */
  labelFont?: string;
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
  terrain: { sea: '#22302f', land: '#8d9a5b', mountain: '#948f88', forest: '#3f6b3a', desert: '#cfae5e', snow: '#e9eff0' },
  ink: '#f3ede0',
  halo: '#141a19',
  pin: '#cbbd9f',
  paths: {
    river: { color: '#7cc4e0', widthFactor: 1.2, cap: 'round' },
    road: { color: '#f4ead2', widthFactor: 0.9, cap: 'round' },
    trail: { color: '#f2d27a', dash: '0.1 2.2', widthFactor: 1, cap: 'round' },
    border: { color: '#ff7f5c', dash: '5 2 1 2', widthFactor: 0.8, cap: 'butt' },
  },
  effects: { smooth: 4, shoreColor: '#9fc0bb', shoreOpacity: 0.35, shoreWidth: 5, shadow: 0.45, grain: 0, texture: 0.5, relief: 0.5, rings: 0, wobble: 14, stains: 0, hatch: 0, cluster: 1 },
};

/** Parchemin : mer bleu-vert, terres crème, encre brune. */
const parchment: MapPalette = {
  terrain: { sea: '#7fa7ad', land: '#efe0b6', mountain: '#c7b085', forest: '#9fb878', desert: '#e6cf96', snow: '#f7f3e8' },
  ink: '#3a2c1d',
  halo: '#f6eedb',
  pin: '#7a2e1d',
  paths: {
    river: { color: '#3f7ea0', widthFactor: 1.2, cap: 'round' },
    road: { color: '#6b4a28', widthFactor: 0.9, cap: 'round' },
    trail: { color: '#7a5a35', dash: '0.1 2.2', widthFactor: 1, cap: 'round' },
    border: { color: '#a8321a', dash: '5 2 1 2', widthFactor: 0.8, cap: 'butt' },
  },
  effects: { smooth: 4, shoreColor: '#f6efdc', shoreOpacity: 0.8, shoreWidth: 6, shadow: 0.3, grain: 0.12, texture: 0.7, relief: 0.4, rings: 0.35, wobble: 16, stains: 0, hatch: 0, cluster: 1 },
};

/** Carte ancienne : papier vieilli, côtes tracées à l'encre. */
const ancient: MapPalette = {
  terrain: { sea: '#c4ad7f', land: '#f0e4c0', mountain: '#c2ae8a', forest: '#b3b878', desert: '#e6cf8c', snow: '#faf6ea' },
  ink: '#3b2a18',
  halo: '#f1e6c6',
  pin: '#7a2a18',
  paths: {
    river: { color: '#4f7a90', widthFactor: 1.2, cap: 'round' },
    road: { color: '#5a3b1c', widthFactor: 0.9, cap: 'round' },
    trail: { color: '#6e4f2c', dash: '0.1 2.2', widthFactor: 1, cap: 'round' },
    border: { color: '#8a2316', dash: '5 2 1 2', widthFactor: 0.8, cap: 'butt' },
  },
  effects: { smooth: 3.5, shoreColor: '#3b2a18', shoreOpacity: 0.75, shoreWidth: 1.6, shadow: 0, grain: 0.22, texture: 0.9, relief: 0.25, rings: 0.4, wobble: 18, stains: 0, hatch: 0, cluster: 1 },
};

/** Vieille toile : mer grise tachée, terres ambrées, encre brune et hachures le long des côtes. */
const weathered: MapPalette = {
  terrain: { sea: '#a7a490', land: '#e2bc85', mountain: '#b88e60', forest: '#b4a35e', desert: '#ebc98f', snow: '#f4ead2' },
  glyph: '#9c6f43',
  labelFont: 'Uncial Antiqua, serif',
  ink: '#2e1d10',
  halo: '#ead6ac',
  pin: '#7a2a18',
  paths: {
    river: { color: '#34454d', widthFactor: 0.75, cap: 'round' },
    road: { color: '#4a2f18', widthFactor: 0.9, cap: 'round' },
    trail: { color: '#5a3b20', dash: '0.1 2.2', widthFactor: 1, cap: 'round' },
    border: { color: '#7a2a12', dash: '5 2 1 2', widthFactor: 0.8, cap: 'butt' },
  },
  effects: { smooth: 3, shoreColor: '#2e1d10', shoreOpacity: 0.85, shoreWidth: 1.4, shadow: 0.25, grain: 0.18, texture: 0.9, relief: 0.3, rings: 0, wobble: 12, stains: 0.6, hatch: 0.75, cluster: 5 },
};

export const MAP_STYLES: Record<MapStyle, MapPalette> = { night, parchment, ancient, weathered };
export const DEFAULT_MAP_STYLE: MapStyle = 'night';

/** Motif de pointillés d'un chemin, converti en unités de carte. */
export function dashFor(paint: { dash?: string }, width: number): string | undefined {
  return paint.dash?.split(' ').map((part) => Number(part) * width).join(' ');
}

export function paletteOf(style: MapStyle | undefined): MapPalette {
  return MAP_STYLES[style ?? DEFAULT_MAP_STYLE];
}

export const FOG_FILLS: Record<FogStyle, { color: string; opacity: number }> = {
  cloud: { color: '#cfc6b8', opacity: 0.92 },
  parchment: { color: '#d8c7a4', opacity: 0.96 },
  night: { color: colors['surface-base'], opacity: 0.97 },
};

export const REGION_COLORS = ['#d9975b', '#8fa38a', '#a58fb0', '#7f9fb5', '#c2a35d', '#b5807a'];
