import { newId } from '../../lib/id';
import { seeded } from './drawingOps';
import type { DrawItem, PathItem, Point, StampItem, Terrain } from './drawingTypes';

export type MapShape = 'island' | 'continent' | 'archipelago';
export const MAP_SHAPES: MapShape[] = ['island', 'continent', 'archipelago'];

const CELL = 30;
const COLS = 80;
const ROWS = 53;
/** Cases de mer garanties tout autour : la terre ne touche jamais le bord. */
const SEA_MARGIN = 3;
const DENSITY = (CELL / 50) ** 2;
const BRUSH = CELL * 1.5;
const MOUNTAIN_LEVEL = 0.64;
const SNOW_LEVEL = 0.79;
const FOREST_MOISTURE = 0.58;

interface ShapeSettings {
  landShare: number;
  falloff: number;
  frequency: number;
}

const SHAPES: Record<MapShape, ShapeSettings> = {
  island: { landShare: 0.2, falloff: 1.2, frequency: 3 },
  continent: { landShare: 0.38, falloff: 0.95, frequency: 2.5 },
  archipelago: { landShare: 0.2, falloff: 0.85, frequency: 5 },
};

function hash(x: number, y: number, seed: number): number {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 2246822519)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise(x: number, y: number, seed: number): number {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const fx = smooth(x - x0);
  const fy = smooth(y - y0);
  const top = hash(x0, y0, seed) * (1 - fx) + hash(x0 + 1, y0, seed) * fx;
  const bottom = hash(x0, y0 + 1, seed) * (1 - fx) + hash(x0 + 1, y0 + 1, seed) * fx;
  return top * (1 - fy) + bottom * fy;
}

/** Bruit fractal entre 0 et 1 : grandes formes, puis détails de plus en plus fins. */
function fractalNoise(x: number, y: number, seed: number, frequency: number): number {
  let total = 0;
  let weight = 0.5;
  let sum = 0;
  let scale = frequency;
  for (let octave = 0; octave < 5; octave += 1) {
    total += valueNoise(x * scale, y * scale, seed + octave * 101) * weight;
    sum += weight;
    weight /= 2;
    scale *= 2;
  }
  return total / sum;
}

/** Déforme les coordonnées avec un bruit lent : les contours deviennent sinueux au lieu de suivre la trame. */
function warp(u: number, v: number, seed: number): [number, number] {
  return [u + (valueNoise(u * 4, v * 4, seed + 901) - 0.5) * 0.16, v + (valueNoise(u * 4 + 17, v * 4 + 5, seed + 902) - 0.5) * 0.16];
}

/** Altitude de chaque case, abaissée vers les bords pour que la terre reste dans la carte. */
export function heightGrid(seed: number, shape: MapShape): number[][] {
  const { falloff, frequency } = SHAPES[shape];
  return Array.from({ length: ROWS }, (_, row) =>
    Array.from({ length: COLS }, (_, col) => {
      const u = col / (COLS - 1);
      const v = row / (ROWS - 1);
      const edge = Math.min(1, Math.hypot((u - 0.5) * 2, (v - 0.5) * 2));
      const [wu, wv] = warp(u, v * (ROWS / COLS), seed);
      const noise = fractalNoise(wu, wv, seed, frequency);
      const inOpenSea = col < SEA_MARGIN || row < SEA_MARGIN || col >= COLS - SEA_MARGIN || row >= ROWS - SEA_MARGIN;
      return inOpenSea ? 0 : Math.max(0, noise - Math.pow(edge, 2) * falloff * 0.5);
    }),
  );
}

/** Niveau de la mer qui laisse émergée la part voulue de la carte, quelle que soit la graine. */
export function seaLevelFor(grid: number[][], landShare: number): number {
  const heights = grid.flat().sort((a, b) => a - b);
  return heights[Math.floor(heights.length * (1 - landShare))]!;
}

const center = (col: number, row: number): Point => [col * CELL + CELL / 2, row * CELL + CELL / 2];

/** Regroupe les cases voisines d'une même ligne en un seul trait de pinceau. */
function runsOf(grid: number[][], matches: (col: number, row: number) => boolean, terrain: Terrain): DrawItem[] {
  const items: DrawItem[] = [];
  grid.forEach((cells, row) => {
    let start = -1;
    for (let col = 0; col <= cells.length; col += 1) {
      const on = col < cells.length && matches(col, row);
      if (on && start < 0) start = col;
      if (!on && start >= 0) {
        const last = col - 1;
        const points: Point[] = [center(start, row), center(last, row)];
        if (last === start) points[1] = [points[0]![0] + 0.1, points[0]![1]];
        items.push({ kind: 'brush', terrain, size: BRUSH, opacity: 1, points });
        start = -1;
      }
    }
  });
  return items;
}

function moistureAt(col: number, row: number, seed: number): number {
  const [u, v] = warp(col / COLS, row / COLS, seed + 5);
  return fractalNoise(u, v, seed + 7777, 8);
}

function stampAt(stamp: string, col: number, row: number, random: () => number, scale: number): StampItem {
  const [x, y] = center(col, row);
  return { kind: 'stamp', id: newId(), stamp, x: x + (random() - 0.5) * CELL, y: y + (random() - 0.5) * CELL, scale, rotation: 0, layer: 'back' };
}

function reliefStamps(grid: number[][], sea: number, seed: number): StampItem[] {
  const random = seeded(seed + 31);
  const stamps: StampItem[] = [];
  grid.forEach((cells, row) =>
    cells.forEach((height, col) => {
      if (height < sea) return;
      const roll = random();
      if (height >= MOUNTAIN_LEVEL && roll < 0.55 * DENSITY * 0.7) stamps.push(stampAt(roll < 0.2 * DENSITY ? 'peak' : 'mountain', col, row, random, 1.1));
      else if (height >= sea + 0.04 && moistureAt(col, row, seed) >= FOREST_MOISTURE && roll < 0.35 * DENSITY) stamps.push(stampAt(roll < 0.15 * DENSITY ? 'tree' : 'pine', col, row, random, 0.8));
      else if (height < MOUNTAIN_LEVEL && height > sea + 0.02 && roll > 1 - 0.03 * DENSITY) stamps.push(stampAt('hill', col, row, random, 0.9));
    }),
  );
  return stamps;
}

/** Descend de case en case vers la plus basse voisine, jusqu'à la mer. */
function riverFrom(grid: number[][], sea: number, col: number, row: number, random: () => number): Point[] | undefined {
  const points: Point[] = [center(col, row)];
  const seen = new Set<string>([`${col},${row}`]);
  for (let step = 0; step < COLS * 2; step += 1) {
    const neighbours = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]
      .map(([dc, dr]) => [col + dc!, row + dr!] as const)
      .filter(([c, r]) => c >= 0 && r >= 0 && c < COLS && r < ROWS && !seen.has(`${c},${r}`));
    const score = (cell: readonly [number, number]) => grid[cell[1]]![cell[0]]! + random() * 0.012;
    const lowest = neighbours.reduce<readonly [number, number] | undefined>((best, cell) => (!best || score(cell) < score(best) ? cell : best), undefined);
    if (!lowest) return undefined;
    [col, row] = lowest;
    seen.add(`${col},${row}`);
    points.push(center(col, row));
    if (grid[row]![col]! < sea) return points.length > 8 ? points.filter((_, i) => i % 2 === 0 || i === points.length - 1) : undefined;
  }
  return undefined;
}

function rivers(grid: number[][], sea: number, seed: number): PathItem[] {
  const random = seeded(seed + 53);
  const sources: [number, number][] = [];
  grid.forEach((cells, row) => cells.forEach((height, col) => height >= MOUNTAIN_LEVEL - 0.04 && sources.push([col, row])));
  const result: PathItem[] = [];
  for (let attempt = 0; attempt < 12 && result.length < 3 && sources.length > 0; attempt += 1) {
    const [col, row] = sources[Math.floor(random() * sources.length)]!;
    const points = riverFrom(grid, sea, col, row, random);
    if (points) result.push({ kind: 'path', id: newId(), style: 'river', width: 5, points, seed: Math.floor(random() * 1e6) });
  }
  return result;
}

function towns(grid: number[][], sea: number, seed: number): StampItem[] {
  const random = seeded(seed + 97);
  const coast: [number, number][] = [];
  grid.forEach((cells, row) =>
    cells.forEach((height, col) => {
      const onLand = height >= sea + 0.03 && height < MOUNTAIN_LEVEL;
      const nearSea = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dc, dr]) => (grid[row + dr!]?.[col + dc!] ?? 0) < sea);
      if (onLand && nearSea) coast.push([col, row]);
    }),
  );
  const picked: StampItem[] = [];
  for (let attempt = 0; attempt < 40 && picked.length < 4 && coast.length > 0; attempt += 1) {
    const [col, row] = coast[Math.floor(random() * coast.length)]!;
    const spot = center(col, row);
    if (picked.some((s) => Math.hypot(s.x - spot[0], s.y - spot[1]) < CELL * 10)) continue;
    picked.push({ ...stampAt(picked.length === 0 ? 'city' : picked.length === 1 ? 'port' : 'house', col, row, random, 1.3), x: spot[0], y: spot[1], layer: 'front' });
  }
  return picked;
}

/** Carte entière à partir d'un simple nombre : la même graine donne toujours la même carte. */
export function generateMap(seed: number, shape: MapShape): DrawItem[] {
  const grid = heightGrid(seed, shape);
  const sea = seaLevelFor(grid, SHAPES[shape].landShare);
  const isLand = (col: number, row: number) => grid[row]![col]! >= sea;
  return [
    ...runsOf(grid, isLand, 'land'),
    ...runsOf(grid, (col, row) => isLand(col, row) && moistureAt(col, row, seed) >= FOREST_MOISTURE && grid[row]![col]! < MOUNTAIN_LEVEL, 'forest'),
    ...runsOf(grid, (col, row) => grid[row]![col]! >= MOUNTAIN_LEVEL, 'mountain'),
    ...runsOf(grid, (col, row) => grid[row]![col]! >= SNOW_LEVEL, 'snow'),
    ...rivers(grid, sea, seed),
    ...reliefStamps(grid, sea, seed),
    ...towns(grid, sea, seed),
  ];
}
