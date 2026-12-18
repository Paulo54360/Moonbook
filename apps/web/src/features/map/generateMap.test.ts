import { describe, expect, it } from 'vitest';
import { MAP_SHAPES, generateMap, generateWorld, heightGrid, seaLevelFor } from './generateMap';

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

  it('les fleuves ne repassent pas sur eux-mêmes', () => {
    for (const seed of [5, 9, 21, 33]) {
      for (const river of generateMap(seed, 'archipelago').filter((i) => i.kind === 'path')) {
        const pts = river.points;
        expect(pts.length).toBeGreaterThan(4);
        const closest = Math.min(...pts.flatMap((a, i) => pts.slice(i + 6).map((b) => Math.hypot(a[0] - b[0], a[1] - b[1]))));
        expect(closest).toBeGreaterThan(15);
      }
    }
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

  it('nomme chaque ville et donne les mêmes noms pour la même graine', () => {
    const labels = (seed: number) => generateMap(seed, 'continent').filter((item) => item.kind === 'label').map((item) => (item.kind === 'label' ? item.text : ''));
    const names = labels(12);
    expect(names.length).toBeGreaterThan(0);
    expect(names.every((name) => /^[A-ZÀ-Ý][A-Za-zà-ÿ’ -]{3,}$/.test(name))).toBe(true);
    expect(names.some((name) => name.startsWith('Mer '))).toBe(true);
    expect(labels(12)).toEqual(names);
  });

  it('sème de nombreux hameaux nommés, sans les superposer', () => {
    const items = generateMap(12, 'continent');
    const dots = items.filter((item) => item.kind === 'stamp' && item.stamp === 'dot');
    expect(dots.length).toBeGreaterThan(12);
    for (const [i, a] of dots.entries()) {
      for (const b of dots.slice(i + 1)) {
        if (a.kind === 'stamp' && b.kind === 'stamp') expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(100);
      }
    }
  });

  it('donne un lieu à chaque ville, sans symbole ni nom de ville dans le dessin', () => {
    const { items, places } = generateWorld(12, 'continent');
    expect(places.length).toBeGreaterThan(0);
    expect(items.filter((item) => item.kind === 'label' && places.some((place) => place.name === item.text))).toHaveLength(0);
    expect(new Set(places.map((place) => place.name)).size).toBe(places.length);
  });

  it('ne superpose aucun nom à un autre', () => {
    const labels = generateWorld(21, 'continent').items.flatMap((item) => (item.kind === 'label' ? [item] : []));
    const box = (l: (typeof labels)[number]) => ({ x0: Math.min(l.points[0]![0], l.points[1]![0]), x1: Math.max(l.points[0]![0], l.points[1]![0]), y0: l.points[0]![1] - l.size, y1: l.points[0]![1] });
    for (const [i, a] of labels.entries()) {
      for (const b of labels.slice(i + 1)) {
        const [p, q] = [box(a), box(b)];
        expect(p.x0 < q.x1 && p.x1 > q.x0 && p.y0 < q.y1 && p.y1 > q.y0).toBe(false);
      }
    }
  });
});
