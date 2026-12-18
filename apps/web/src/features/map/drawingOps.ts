import type { DrawItem, Point, StampItem } from './drawingTypes';
import type { Terrain } from './drawingTypes';
import { newId } from '../../lib/id';

/** Pseudo-hasard déterministe : un même tracé se redessine toujours à l'identique. */
export function seeded(seed: number): () => number {
  let state = seed >>> 0 || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** Courbe lissée (Catmull-Rom) avec de légères irrégularités naturelles. */
export function naturalPath(points: Point[], seed: number, roughness = 0.12): string {
  return smoothPath(naturalPoints(points, seed, roughness));
}

/** Tracé légèrement irrégulier, sous forme de points. */
export function naturalPoints(points: Point[], seed: number, roughness = 0.12): Point[] {
  if (points.length < 2) return points;
  const random = seeded(seed);
  const jittered: Point[] = [points[0]!];
  for (let i = 1; i < points.length; i += 1) {
    const [ax, ay] = points[i - 1]!;
    const [bx, by] = points[i]!;
    const length = Math.hypot(bx - ax, by - ay);
    const steps = Math.max(1, Math.floor(length / 40));
    for (let s = 1; s <= steps; s += 1) {
      const t = s / steps;
      const isEnd = s === steps;
      const offset = isEnd ? 0 : (random() - 0.5) * length * roughness / steps;
      const nx = -(by - ay) / (length || 1);
      const ny = (bx - ax) / (length || 1);
      jittered.push([ax + (bx - ax) * t + nx * offset, ay + (by - ay) * t + ny * offset]);
    }
  }
  return jittered;
}

/** Échantillonne la courbe lissée de `smoothPath` : `perSegment` points entre deux points d'origine. */
export function smoothPoints(points: Point[], perSegment: number): Point[] {
  if (points.length < 3) return points;
  const sampled: Point[] = [points[0]!];
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i]!;
    const p1 = points[i]!;
    const p2 = points[i + 1]!;
    const p3 = points[i + 2] ?? p2;
    for (let step = 1; step <= perSegment; step += 1) {
      const t = step / perSegment;
      const u = 1 - t;
      const c1: Point = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2: Point = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      sampled.push([u * u * u * p1[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p2[0], u * u * u * p1[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p2[1]]);
    }
  }
  return sampled;
}

/** Un tracé qui revient près de son départ enferme une zone : le pinceau la remplit alors. */
export function isClosedLoop(points: Point[], brushSize: number): boolean {
  if (points.length < 8) return false;
  const [first, last] = [points[0]!, points[points.length - 1]!];
  const closeEnough = Math.hypot(first[0] - last[0], first[1] - last[1]) <= Math.max(brushSize * 1.5, 30);
  return closeEnough && polygonArea(points) > brushSize * brushSize * 4;
}

function polygonArea(points: Point[]): number {
  const twice = points.reduce((sum, [x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length]!;
    return sum + (x * ny - nx * y);
  }, 0);
  return Math.abs(twice) / 2;
}

/** Décalages (en unités de symbole) des symboles qui forment un massif ; même identifiant, même massif. */
export function clusterOffsets(id: string, count: number): { dx: number; dy: number; scale: number }[] {
  const random = seeded([...id].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 7));
  return Array.from({ length: count }, () => ({ dx: (random() - 0.5) * 56, dy: (random() - 0.5) * 36, scale: 0.55 + random() * 0.35 })).sort((a, b) => a.dy - b.dy);
}

const HAMLET_REACH = 70;

/** Un hameau dessiné : son point et son nom, qui peuvent devenir un vrai lieu avec fiche. */
export function hamletAt(items: DrawItem[], index: number): { name: string; x: number; y: number; indices: number[] } | undefined {
  const picked = items[index];
  if (!picked) return undefined;
  const dotIndex = picked.kind === 'stamp' && picked.stamp === 'dot' ? index : undefined;
  const labelIndex = picked.kind === 'label' ? index : undefined;
  const near = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= HAMLET_REACH;
  const find = (from: [number, number], match: (item: DrawItem) => [number, number] | undefined) =>
    items.findIndex((item) => {
      const point = match(item);
      return point !== undefined && near(from, point);
    });
  const labelStart = (item: DrawItem): [number, number] | undefined => (item.kind === 'label' ? [item.points[0]![0], item.points[0]![1]] : undefined);
  const dotPoint = (item: DrawItem): [number, number] | undefined => (item.kind === 'stamp' && item.stamp === 'dot' ? [item.x, item.y] : undefined);
  const dot = dotIndex ?? find(labelStart(picked) ?? [0, 0], dotPoint);
  const label = labelIndex ?? find(dotPoint(picked) ?? [0, 0], labelStart);
  const dotItem = items[dot];
  const labelItem = items[label];
  if (dotItem?.kind !== 'stamp' || labelItem?.kind !== 'label') return undefined;
  return { name: labelItem.text, x: dotItem.x, y: dotItem.y, indices: [dot, label] };
}

const WOBBLE_STEP = 24;

/** Champ de déformation lisse et déterministe : deux points voisins sont décalés presque pareil. */
function wobbleAt([x, y]: Point, amplitude: number): Point {
  const dx = Math.sin(x * 0.013 + y * 0.021) + Math.sin(x * 0.007 - y * 0.019 + 1.7);
  const dy = Math.sin(x * 0.017 - y * 0.011 + 0.6) + Math.sin(x * 0.009 + y * 0.023 + 2.9);
  return [x + (dx * amplitude) / 2, y + (dy * amplitude) / 2];
}

/** Rend un contour irrégulier : le tracé est échantillonné puis déformé par le champ, une fois pour toutes. */
export function wobbledPoints(points: Point[], amplitude: number): Point[] {
  if (amplitude <= 0) return points;
  const dense: Point[] = [points[0]!];
  for (let i = 1; i < points.length; i += 1) {
    const [ax, ay] = points[i - 1]!;
    const [bx, by] = points[i]!;
    const steps = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / WOBBLE_STEP));
    for (let s = 1; s <= steps; s += 1) dense.push([ax + ((bx - ax) * s) / steps, ay + ((by - ay) * s) / steps]);
  }
  return dense.map((point) => wobbleAt(point, amplitude));
}

/** Découpe un fleuve en tronçons qui se recouvrent d'un point ; `progress` va de 0 (source) à 1 (embouchure). */
export function riverSegments(points: Point[], parts: number): { points: Point[]; progress: number }[] {
  const size = Math.ceil((points.length - 1) / parts);
  return Array.from({ length: parts }, (_, index) => ({
    points: points.slice(index * size, Math.min(points.length, (index + 1) * size + 1)),
    progress: (index + 0.5) / parts,
  })).filter((segment) => segment.points.length >= 2);
}

export function smoothPath(points: Point[]): string {
  if (points.length < 2) return '';
  const [first] = points;
  let d = `M${first![0].toFixed(1)} ${first![1].toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i]!;
    const p1 = points[i]!;
    const p2 = points[i + 1]!;
    const p3 = points[i + 2] ?? p2;
    const c1: Point = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Point = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

export function polylineLength(points: Point[]): number {
  return points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - points[i]![0], p[1] - points[i]![1]), 0);
}

const SCATTER: Partial<Record<Terrain, string[]>> = {
  mountain: ['mountain', 'peak', 'hill'],
  forest: ['pine', 'tree', 'pine'],
};

/** Sème des tampons le long d'un tracé de relief ou de forêt (Story 4.7). */
export function scatterStamps(terrain: Terrain, points: Point[], brushSize: number, seed: number): StampItem[] {
  const kinds = SCATTER[terrain];
  if (!kinds || points.length === 0) return [];
  const random = seeded(seed);
  const spacing = Math.max(24, brushSize * 0.8);
  const stamps: StampItem[] = [];
  let travelled = spacing;
  for (let i = 1; i < points.length; i += 1) {
    const [ax, ay] = points[i - 1]!;
    const [bx, by] = points[i]!;
    const length = Math.hypot(bx - ax, by - ay);
    travelled += length;
    while (travelled >= spacing) {
      travelled -= spacing;
      const t = 1 - travelled / (length || 1);
      stamps.push({
        kind: 'stamp',
        id: newId(),
        stamp: kinds[Math.floor(random() * kinds.length)]!,
        x: ax + (bx - ax) * t + (random() - 0.5) * brushSize * 0.4,
        y: ay + (by - ay) * t + (random() - 0.5) * brushSize * 0.4,
        scale: (brushSize / 40) * (0.8 + random() * 0.4),
        rotation: 0,
        layer: 'front',
      });
    }
  }
  return stamps;
}

/** Historique d'annulation par instantanés, au moins 50 niveaux (Story 4.6). */
export class History {
  private past: DrawItem[][] = [];
  private future: DrawItem[][] = [];
  constructor(private readonly limit = 100) {}

  push(previous: DrawItem[]): void {
    this.past.push(previous);
    if (this.past.length > this.limit) this.past.shift();
    this.future = [];
  }

  undo(current: DrawItem[]): DrawItem[] | undefined {
    const previous = this.past.pop();
    if (previous) this.future.push(current);
    return previous;
  }

  redo(current: DrawItem[]): DrawItem[] | undefined {
    const next = this.future.pop();
    if (next) this.past.push(current);
    return next;
  }

  get canUndo(): boolean {
    return this.past.length > 0;
  }

  get canRedo(): boolean {
    return this.future.length > 0;
  }
}

export function pointInPolygon([x, y]: Point, polygon: Point[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const [xi, yi] = polygon[i]!;
    const [xj, yj] = polygon[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function centroid(points: Point[]): Point {
  const sum = points.reduce<Point>((acc, p) => [acc[0] + p[0], acc[1] + p[1]], [0, 0]);
  return [sum[0] / points.length, sum[1] / points.length];
}

/** Taille d'étiquette qui tient sur la courbe ; `fits` est faux sous le minimum lisible. */
export function fitLabel(text: string, curveLength: number, preferred: number, minimum = 12): { size: number; fits: boolean } {
  const needed = text.length * 0.55;
  const size = Math.min(preferred, curveLength / Math.max(needed, 1));
  return { size: Math.max(size, minimum), fits: size >= minimum };
}
