import { describe, expect, it } from 'vitest';
import type { DrawItem } from './drawingTypes';
import { hitItem, itemBounds, moveItem } from './selection';

const stamp: DrawItem = { kind: 'stamp', id: 's', stamp: 'tower', x: 100, y: 100, scale: 1, rotation: 0, layer: 'front' };
const road: DrawItem = { kind: 'path', id: 'p', style: 'road', width: 10, points: [[0, 0], [200, 0]], seed: 1 };
const land: DrawItem = { kind: 'fill', terrain: 'land', opacity: 1, points: [[0, 0], [300, 0], [300, 300], [0, 300]] };

describe('sélection sur la carte', () => {
  it('prend l’élément le plus haut sous le point', () => {
    expect(hitItem([land, stamp], [105, 95], 0)).toBe(1);
    expect(hitItem([land, stamp], [250, 250], 0)).toBe(0);
  });

  it('ne trouve rien en dehors des éléments', () => {
    expect(hitItem([stamp, road], [500, 500], 5)).toBeUndefined();
  });

  it('applique une tolérance autour d’un chemin', () => {
    expect(hitItem([road], [50, 12], 0)).toBeUndefined();
    expect(hitItem([road], [50, 12], 10)).toBe(0);
  });

  it('ignore la gomme', () => {
    const erase: DrawItem = { kind: 'brush', terrain: 'erase', size: 40, opacity: 1, points: [[10, 10]] };
    expect(hitItem([erase], [10, 10], 0)).toBeUndefined();
  });

  it('déplace un tampon et un tracé', () => {
    expect(moveItem(stamp, 10, -5)).toMatchObject({ x: 110, y: 95 });
    expect(moveItem(road, 5, 5)).toMatchObject({ points: [[5, 5], [205, 5]] });
  });

  it('calcule le cadre d’un élément', () => {
    expect(itemBounds(stamp)).toEqual({ x: 80, y: 80, width: 40, height: 40 });
    expect(itemBounds(road)).toEqual({ x: -5, y: -5, width: 210, height: 10 });
  });
});
