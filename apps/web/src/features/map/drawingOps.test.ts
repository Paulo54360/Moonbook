import { describe, expect, it } from 'vitest';
import type { Point } from './drawingTypes';
import { isClosedLoop, riverSegments, smoothPoints, wobbledPoints } from './drawingOps';

const line = (count: number): Point[] => Array.from({ length: count }, (_, i) => [i * 10, 0]);

describe('fleuve en tronçons', () => {
  it('couvre tout le tracé, les tronçons se recouvrant d’un point', () => {
    const segments = riverSegments(line(13), 4);
    expect(segments).toHaveLength(4);
    expect(segments[0]!.points[0]).toEqual([0, 0]);
    expect(segments[3]!.points.at(-1)).toEqual([120, 0]);
    segments.slice(1).forEach((segment, i) => expect(segment.points[0]).toEqual(segments[i]!.points.at(-1)));
  });

  it('va de la source (0) à l’embouchure (1)', () => {
    const progress = riverSegments(line(13), 4).map((s) => s.progress);
    expect(progress[0]).toBeLessThan(0.2);
    expect(progress.at(-1)).toBeGreaterThan(0.8);
  });
});

describe('courbe échantillonnée', () => {
  it('passe par les points d’origine et en ajoute entre eux', () => {
    const points: Point[] = [[0, 0], [10, 10], [20, 0], [30, 10]];
    const sampled = smoothPoints(points, 4);
    expect(sampled).toHaveLength(1 + 3 * 4);
    expect(sampled[0]).toEqual([0, 0]);
    expect(sampled[4]![0]).toBeCloseTo(10);
    expect(sampled.at(-1)![0]).toBeCloseTo(30);
  });
});

describe('contour irrégulier', () => {
  const stroke: Point[] = [[0, 0], [300, 0]];

  it('ne change rien sans amplitude', () => {
    expect(wobbledPoints(stroke, 0)).toBe(stroke);
  });

  it('est déterministe et reste dans l’amplitude', () => {
    const first = wobbledPoints(stroke, 10);
    expect(wobbledPoints(stroke, 10)).toEqual(first);
    expect(first.length).toBeGreaterThan(stroke.length);
    first.forEach(([x, y], i) => {
      const ideal = (i / (first.length - 1)) * 300;
      expect(Math.abs(x - ideal)).toBeLessThanOrEqual(10.01);
      expect(Math.abs(y)).toBeLessThanOrEqual(10.01);
    });
  });
});

describe('contour fermé au pinceau', () => {
  const circle: Point[] = Array.from({ length: 24 }, (_, i) => [200 + 150 * Math.cos((i / 24) * Math.PI * 2), 200 + 150 * Math.sin((i / 24) * Math.PI * 2)]);

  it('reconnaît un tour complet', () => {
    expect(isClosedLoop([...circle, circle[0]!], 40)).toBe(true);
  });

  it('ignore un trait ouvert ou trop court', () => {
    expect(isClosedLoop(circle.slice(0, 12), 40)).toBe(false);
    expect(isClosedLoop(circle.slice(0, 5), 40)).toBe(false);
  });

  it('ignore une boucle minuscule', () => {
    const tiny = circle.map(([x, y]): Point => [x / 20, y / 20]);
    expect(isClosedLoop([...tiny, tiny[0]!], 40)).toBe(false);
  });
});
