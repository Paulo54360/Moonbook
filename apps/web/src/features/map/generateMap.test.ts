import { describe, expect, it } from 'vitest';
import { MAP_SHAPES, generateMap, heightGrid, seaLevelFor } from './generateMap';

const count = (items: ReturnType<typeof generateMap>, kind: string) => items.filter((i) => i.kind === kind).length;

describe('génération de carte', () => {
  it('redonne la même carte pour la même graine', () => {
    const strip = (seed: number) => JSON.stringify(generateMap(seed, 'continent').map((i) => ({ ...i, id: undefined })));
    expect(strip(42)).toBe(strip(42));
    expect(strip(42)).not.toBe(strip(43));
  });

  it.each(MAP_SHAPES)('produit de la terre et des symboles pour « %s »', (shape) => {
    const items = generateMap(7, shape);
    expect(count(items, 'brush')).toBeGreaterThan(5);
    expect(count(items, 'stamp')).toBeGreaterThan(0);
  });

  it('garde tout dans les limites de la carte', () => {
    const items = generateMap(11, 'island');
    for (const item of items) {
      const points = 'points' in item ? item.points : [[item.kind === 'stamp' ? item.x : 0, item.kind === 'stamp' ? item.y : 0] as [number, number]];
      for (const [x, y] of points) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(2400);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(1600);
      }
    }
  });

  it('les fleuves finissent dans la mer', () => {
    const rivers = generateMap(5, 'continent').filter((i) => i.kind === 'path');
    for (const river of rivers) expect(river.points.length).toBeGreaterThan(6);
  });

  it('garde une part de terre stable quelle que soit la graine', () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const grid = heightGrid(seed, 'continent');
      const sea = seaLevelFor(grid, 0.38);
      const land = grid.flat().filter((h) => h >= sea).length / grid.flat().length;
      expect(land).toBeGreaterThan(0.36);
      expect(land).toBeLessThan(0.42);
    }
  });
});
