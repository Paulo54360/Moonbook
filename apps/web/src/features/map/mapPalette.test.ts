import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../../design/contrast';
import { DEFAULT_MAP_STYLE, MAP_STYLES, paletteOf } from './mapPalette';

const LAND_TERRAINS = ['land', 'mountain', 'forest', 'desert', 'snow'] as const;

describe('palettes de carte', () => {
  it.each(Object.entries(MAP_STYLES))('%s : le halo sépare l’encre du fond', (_, palette) => {
    expect(contrastRatio(palette.ink, palette.halo)).toBeGreaterThanOrEqual(7);
  });

  it('nuit : chaque terre se distingue de la mer', () => {
    const { terrain } = MAP_STYLES.night;
    for (const name of LAND_TERRAINS) expect(contrastRatio(terrain[name], terrain.sea)).toBeGreaterThanOrEqual(2);
  });

  it.each(['parchment', 'ancient', 'weathered'] as const)('%s : l’encre se lit sur chaque terre', (style) => {
    const { terrain, ink } = MAP_STYLES[style];
    for (const name of LAND_TERRAINS) expect(contrastRatio(ink, terrain[name])).toBeGreaterThanOrEqual(4.5);
  });

  it('utilise la nuit quand aucun style n’est choisi', () => {
    expect(paletteOf(undefined)).toBe(MAP_STYLES[DEFAULT_MAP_STYLE]);
  });
});
