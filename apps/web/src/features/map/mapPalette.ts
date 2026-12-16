import type { FogStyle } from '@moonbook/shared';
import type { PathStyle, Terrain } from './drawingTypes';
import { colors } from '../../design/tokens';

/** Teintes de terrain accordées à la palette Veillée (sourdes, chaudes, sans noir pur). */
export const TERRAIN_COLORS: Record<Terrain, string> = {
  sea: '#22302f',
  land: '#3b3127',
  mountain: '#4a3f34',
  forest: '#2f3727',
  desert: '#5b4b35',
  snow: '#8c8478',
};

export const PATH_STYLES: Record<PathStyle, { color: string; dash?: string; widthFactor: number }> = {
  river: { color: '#5d7a78', widthFactor: 1.2 },
  road: { color: colors['text-secondary'], dash: undefined, widthFactor: 0.8 },
  trail: { color: colors['text-subtle'], dash: '6 6', widthFactor: 0.6 },
  border: { color: colors.accent, dash: '14 6 3 6', widthFactor: 0.7 },
};

export const FOG_FILLS: Record<FogStyle, { color: string; opacity: number }> = {
  cloud: { color: '#cfc6b8', opacity: 0.92 },
  parchment: { color: '#d8c7a4', opacity: 0.96 },
  night: { color: colors['surface-base'], opacity: 0.97 },
};

export const MAP_BACKGROUND = TERRAIN_COLORS.sea;
export const LINE_ART = colors['text-primary'];
export const REGION_COLORS = ['#d9975b', '#8fa38a', '#a58fb0', '#7f9fb5', '#c2a35d', '#b5807a'];
