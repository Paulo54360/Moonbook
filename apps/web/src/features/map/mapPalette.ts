import type { FogStyle } from '@moonbook/shared';
import type { PathStyle, Terrain } from './drawingTypes';
import { colors } from '../../design/tokens';

/** Teintes de terrain sur fond de mer sombre : chaque terre garde au moins 3:1 face à la mer. */
export const TERRAIN_COLORS: Record<Terrain, string> = {
  sea: '#22302f',
  land: '#8a7752',
  mountain: '#a08a6a',
  forest: '#5e8046',
  desert: '#b59a5e',
  snow: '#d8d2c6',
};

/** Encre claire de la carte, indépendante du thème de l'application (la mer est toujours sombre). */
export const MAP_INK = '#f3ede0';
/** Halo sombre autour des textes, pour qu'ils restent lisibles sur toute terre. */
export const MAP_HALO = '#141a19';
/** Épingle de lieu au repos. */
export const PIN_COLOR = '#cbbd9f';

export const PATH_STYLES: Record<PathStyle, { color: string; dash?: string; widthFactor: number }> = {
  river: { color: '#9bd0e0', widthFactor: 1.2 },
  road: { color: '#e2d6bd', dash: undefined, widthFactor: 0.8 },
  trail: { color: '#cbbd9f', dash: '6 6', widthFactor: 0.6 },
  border: { color: '#f0a07c', dash: '14 6 3 6', widthFactor: 0.7 },
};

export const FOG_FILLS: Record<FogStyle, { color: string; opacity: number }> = {
  cloud: { color: '#cfc6b8', opacity: 0.92 },
  parchment: { color: '#d8c7a4', opacity: 0.96 },
  night: { color: colors['surface-base'], opacity: 0.97 },
};

export const MAP_BACKGROUND = TERRAIN_COLORS.sea;
export const LINE_ART = MAP_INK;
export const REGION_COLORS = ['#d9975b', '#8fa38a', '#a58fb0', '#7f9fb5', '#c2a35d', '#b5807a'];
