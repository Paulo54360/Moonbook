import { newId } from '../../lib/id';
import { seeded } from './drawingOps';
import type { DrawItem, LabelItem, PathItem, Point, StampItem, Terrain } from './drawingTypes';

export type MapShape = 'island' | 'continent' | 'archipelago';
export const MAP_SHAPES: MapShape[] = ['island', 'continent', 'archipelago'];

const CELL = 15;
const COLS = 160;
const ROWS = 106;
/** Cases de mer garanties tout autour : la terre ne touche jamais le bord. */
const SEA_MARGIN = 6;
const RAMP_CELLS = 14;
const DENSITY = (CELL / 50) ** 2;
const TOWN_SPACING = 230;
const MAX_TOWNS = 8;
const RIVER_SAMPLING = 4;
const BRUSH = CELL * 1.5;
const MOUNTAIN_SHARE = 0.14;
const SNOW_SHARE = 0.04;
const RIVER_MOMENTUM = 0.006;
const MAX_RIVER_DETOUR = 2;
const SELF_CROSS_GAP = 14;
const FOREST_MOISTURE = 0.58;

interface ShapeSettings {
  landShare: number;
  falloff: number;
  frequency: number;
}

const SHAPES: Record<MapShape, ShapeSettings> = {
  island: { landShare: 0.2, falloff: 1.2, frequency: 3 },
  continent: { landShare: 0.38, falloff: 0.95, frequency: 2.5 },
  archipelago: { landShare: 0.22, falloff: 0.3, frequency: 6 },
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

/** Monte de 0 (bord de la carte) à 1 en passant par la marge de mer : la terre s'arrondit avant le bord au lieu d'être coupée. */
function shoreRamp(col: number, row: number): number {
  const toBorder = Math.min(col, row, COLS - 1 - col, ROWS - 1 - row);
  const t = Math.min(1, Math.max(0, (toBorder - SEA_MARGIN) / RAMP_CELLS));
  return t * t * (3 - 2 * t);
}

/** Altitude de chaque case, abaissée vers les bords pour que la terre reste dans la carte. */
export function heightGrid(seed: number, shape: MapShape): number[][] {
  const { falloff, frequency } = SHAPES[shape];
  return Array.from({ length: ROWS }, (_, row) =>
    Array.from({ length: COLS }, (_, col) => {
      const u = col / (COLS - 1);
      const v = row / (ROWS - 1);
      const edge = Math.hypot((u - 0.5) * 2, (v - 0.5) * 2);
      const [wu, wv] = warp(u, v * (ROWS / COLS), seed);
      const noise = fractalNoise(wu, wv, seed, frequency);
      return Math.max(0, noise - Math.pow(edge, 2) * falloff * 0.5) * shoreRamp(col, row);
    }),
  );
}

/** Altitudes de coupure, relatives à chaque carte : la mer, puis le haut du relief et les neiges. */
interface Levels {
  sea: number;
  mountain: number;
  snow: number;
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

function reliefStamps(grid: number[][], { sea, mountain }: Levels, seed: number): StampItem[] {
  const random = seeded(seed + 31);
  const stamps: StampItem[] = [];
  grid.forEach((cells, row) =>
    cells.forEach((height, col) => {
      if (height < sea) return;
      const roll = random();
      if (height >= mountain && roll < 0.55 * DENSITY * 0.7) stamps.push(stampAt(roll < 0.2 * DENSITY ? 'peak' : 'mountain', col, row, random, 1.1));
      else if (height >= sea + 0.04 && moistureAt(col, row, seed) >= FOREST_MOISTURE && roll < 0.35 * DENSITY) stamps.push(stampAt(roll < 0.15 * DENSITY ? 'tree' : 'pine', col, row, random, 0.8));
      else if (height < mountain && height > sea + 0.02 && roll > 1 - 0.03 * DENSITY) stamps.push(stampAt('hill', col, row, random, 0.9));
    }),
  );
  return stamps;
}

/** Un fleuve crédible est assez long et ne tourne pas en rond. */
function isDirect(points: Point[]): boolean {
  const [first, last] = [points[0]!, points[points.length - 1]!];
  const straight = Math.hypot(last[0] - first[0], last[1] - first[1]);
  return points.length > 16 && points.length * CELL < straight * MAX_RIVER_DETOUR && !crossesItself(points);
}

/** Vrai si le fleuve repasse tout près d'un point déjà tracé bien plus tôt. */
function crossesItself(points: Point[]): boolean {
  return points.some((a, i) => points.slice(i + SELF_CROSS_GAP).some((b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < CELL * 2.5));
}

/** Descend de case en case vers la plus basse voisine, jusqu'à la mer. */
function riverFrom(grid: number[][], sea: number, col: number, row: number, random: () => number): Point[] | undefined {
  let heading: [number, number] = [0, 0];
  const points: Point[] = [center(col, row)];
  const seen = new Set<string>([`${col},${row}`]);
  for (let step = 0; step < COLS * 2; step += 1) {
    const neighbours = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]
      .map(([dc, dr]) => [col + dc!, row + dr!] as const)
      .filter(([c, r]) => c >= 0 && r >= 0 && c < COLS && r < ROWS && !seen.has(`${c},${r}`));
    const score = (cell: readonly [number, number]) => {
      const [dc, dr] = [cell[0] - col, cell[1] - row];
      const turn = 1 - (dc * heading[0] + dr * heading[1]) / (Math.hypot(dc, dr) * Math.hypot(...heading) || 1);
      return grid[cell[1]]![cell[0]]! + random() * 0.002 + turn * RIVER_MOMENTUM;
    };
    const lowest = neighbours.reduce<readonly [number, number] | undefined>((best, cell) => (!best || score(cell) < score(best) ? cell : best), undefined);
    if (!lowest) return undefined;
    heading = [lowest[0] - col, lowest[1] - row];
    [col, row] = lowest;
    seen.add(`${col},${row}`);
    points.push(center(col, row));
    if (grid[row]![col]! < sea) return isDirect(points) ? points.filter((_, i) => i % RIVER_SAMPLING === 0 || i === points.length - 1) : undefined;
  }
  return undefined;
}

const RIVER_MIN_GAP = 70;

/** Deux fleuves ne se frôlent pas avant l'embouchure : on écarte celui qui longe un autre. */
function runsBesideAnother(points: Point[], others: PathItem[]): boolean {
  const upstream = points.slice(0, Math.ceil(points.length * 0.7));
  return others.some((other) => upstream.some(([x, y]) => other.points.some(([ox, oy]) => Math.hypot(x - ox, y - oy) < RIVER_MIN_GAP)));
}

function rivers(grid: number[][], { sea, mountain }: Levels, seed: number): PathItem[] {
  const random = seeded(seed + 53);
  const sources: [number, number][] = [];
  grid.forEach((cells, row) => cells.forEach((height, col) => height >= mountain - 0.02 && sources.push([col, row])));
  const result: PathItem[] = [];
  for (let attempt = 0; attempt < 30 && result.length < 3 && sources.length > 0; attempt += 1) {
    const [col, row] = sources[Math.floor(random() * sources.length)]!;
    const points = riverFrom(grid, sea, col, row, random);
    if (points && !runsBesideAnother(points, result)) result.push({ kind: 'path', id: newId(), style: 'river', width: 5, points, seed: Math.floor(random() * 1e6) });
  }
  return result;
}

function towns(grid: number[][], { sea, mountain }: Levels, seed: number): StampItem[] {
  const random = seeded(seed + 97);
  const coast: [number, number][] = [];
  grid.forEach((cells, row) =>
    cells.forEach((height, col) => {
      const onLand = height >= sea + 0.03 && height < mountain;
      const nearSea = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dc, dr]) => (grid[row + dr!]?.[col + dc!] ?? 0) < sea);
      if (onLand && nearSea) coast.push([col, row]);
    }),
  );
  const picked: StampItem[] = [];
  for (let attempt = 0; attempt < 40 && picked.length < MAX_TOWNS && coast.length > 0; attempt += 1) {
    const [col, row] = coast[Math.floor(random() * coast.length)]!;
    const spot = center(col, row);
    if (picked.some((s) => Math.hypot(s.x - spot[0], s.y - spot[1]) < TOWN_SPACING)) continue;
    picked.push({ ...stampAt(picked.length === 0 ? 'city' : picked.length === 1 ? 'port' : 'house', col, row, random, 1.3), x: spot[0], y: spot[1], layer: 'front' });
  }
  return picked;
}

const NAME_STARTS = ['Aur', 'Bel', 'Cal', 'Dor', 'El', 'Fal', 'Gal', 'Hel', 'Ir', 'Kor', 'Lor', 'Mar', 'Nor', 'Or', 'Pel', 'Ran', 'Sil', 'Tor', 'Val', 'Zan'];
const NAME_MIDDLES = ['a', 'e', 'o', 'an', 'el', 'or', 'en', 'is'];
const NAME_ENDS = ['ys', 'ia', 'on', 'ar', 'eth', 'ac', 'um', 'ora', 'ène', 'is'];
const NAME_OFFSET = 50;
const NAME_SIZE = 34;

/** Nom inventé de ville : la même graine redonne les mêmes noms. */
export function placeName(random: () => number): string {
  const pick = (list: string[]) => list[Math.floor(random() * list.length)]!;
  return `${pick(NAME_STARTS)}${random() < 0.5 ? pick(NAME_MIDDLES) : ''}${pick(NAME_ENDS)}`;
}

export interface GeneratedPlace {
  name: string;
  x: number;
  y: number;
  icon: 'city' | 'port' | 'camp';
}

const PLACE_ICONS: GeneratedPlace['icon'][] = ['city', 'port'];

/** Les villes deviennent des lieux avec leur fiche : leur nom est réservé tout de suite, pour que rien ne le recouvre. */
function namedTowns(stamps: StampItem[], seed: number, board: LabelBoard): GeneratedPlace[] {
  const random = seeded(seed + 211);
  return stamps.map((stamp, index) => {
    const name = placeName(random);
    const half = (name.length * PIN_LABEL_SIZE * 0.5) / 2;
    board.reserve({ x0: stamp.x - half, y0: stamp.y - PIN_LABEL_SIZE, x1: stamp.x + half, y1: stamp.y + PIN_LABEL_OFFSET + 10 });
    return { name, x: stamp.x, y: stamp.y, icon: PLACE_ICONS[index] ?? 'camp' };
  });
}

const HAMLET_SPACING = 165;
const MAX_HAMLETS = 36;
const HAMLET_ATTEMPTS = 900;
const HAMLET_NAME_SIZE = 19;
const HAMLET_SHIFTS: Point[] = [[0, 0], [0, -1.2], [0, 1.2]];
/** Largeur d'une lettre, en parts de la taille du texte : assez pour que le nom tienne entier sur son tracé. */
const CHAR_WIDTH = 0.9;
const LABEL_MARGIN = 20;

interface Box { x0: number; y0: number; x1: number; y1: number }

const overlaps = (a: Box, b: Box) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

/** Emplacements déjà pris par des noms : un nouveau nom se décale ou se retire plutôt que d'en recouvrir un autre. */
class LabelBoard {
  private readonly taken: Box[] = [];

  reserve(box: Box): void {
    this.taken.push(box);
  }

  place(cx: number, cy: number, text: string, size: number, shifts: Point[] = DEFAULT_SHIFTS): Point[] | undefined {
    const spaced = size >= 50 ? 0.2 : 0;
    const half = (text.length * size * (CHAR_WIDTH + spaced)) / 2;
    const middle = Math.min(Math.max(cx, half + LABEL_MARGIN), COLS * CELL - half - LABEL_MARGIN);
    for (const [dx, dy] of shifts) {
      const x = Math.min(Math.max(middle + dx * size, half + LABEL_MARGIN), COLS * CELL - half - LABEL_MARGIN);
      const y = cy + dy * size;
      const box = { x0: x - half, y0: y - size, x1: x + half, y1: y + size * 0.35 };
      if (this.taken.some((other) => overlaps(box, other))) continue;
      this.taken.push(box);
      return [[x - half, y], [x + half, y]];
    }
    return undefined;
  }
}

const DEFAULT_SHIFTS: Point[] = [[0, 0], [0, -1.6], [0, 1.6], [0, -3], [0, 3], [4, 0], [-4, 0]];
const PIN_LABEL_SIZE = 40;
const PIN_LABEL_OFFSET = 58;

/** Un nom de hameau qui dit où il se trouve : un port près de la mer, un mont près des cimes. */
function hamletName(random: () => number, nearSea: boolean, high: boolean): string {
  const base = placeName(random);
  const roll = random();
  if (nearSea && roll < 0.35) return `Port-${base}`;
  if (high && roll < 0.35) return `Mont-${base}`;
  return base;
}

/** Des dizaines de petits lieux, chacun un point à l'encre et son nom : ce qui donne de la vie à la carte. */
function hamlets(grid: number[][], { sea, mountain, snow }: Levels, seed: number, towns: StampItem[], board: LabelBoard): DrawItem[] {
  const random = seeded(seed + 401);
  const spots: Point[] = towns.map((town) => [town.x, town.y]);
  const items: DrawItem[] = [];
  for (let attempt = 0; attempt < HAMLET_ATTEMPTS && items.length < MAX_HAMLETS * 2; attempt += 1) {
    const col = 4 + Math.floor(random() * (COLS - 8));
    const row = 4 + Math.floor(random() * (ROWS - 8));
    const height = grid[row]![col]!;
    if (height < sea + 0.03 || height >= snow) continue;
    const [x, y] = center(col, row);
    if (spots.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < HAMLET_SPACING)) continue;
    const nearSea = [[3, 0], [-3, 0], [0, 3], [0, -3]].some(([dc, dr]) => (grid[row + dr!]?.[col + dc!] ?? 0) < sea);
    const text = hamletName(random, nearSea, height >= (sea + mountain) / 2);
    const width = text.length * HAMLET_NAME_SIZE * CHAR_WIDTH;
    const points = board.place(x + 10 + width / 2, y + 7, text, HAMLET_NAME_SIZE, HAMLET_SHIFTS);
    if (!points) continue;
    spots.push([x, y]);
    items.push(
      { kind: 'stamp', id: newId(), stamp: 'dot', x, y, scale: 0.7, rotation: 0, layer: 'front' },
      { kind: 'label', id: newId(), text, points, size: HAMLET_NAME_SIZE, font: 'display' },
    );
  }
  return items;
}

const SEA_NAME_SIZE = 64;
const RANGE_NAME_SIZE = 44;
const SEA_SEARCH_RADIUS = 30;
const SEA_CANDIDATES = 160;

const withArticle = (prefix: string, name: string) => `${prefix}${/^[AEIOUÈ]/i.test(name) ? 'd’' : 'de '}${name}`;

function landDistance(grid: number[][], sea: number, col: number, row: number): number {
  for (let ring = 1; ring <= SEA_SEARCH_RADIUS; ring += 1) {
    for (let dr = -ring; dr <= ring; dr += 1) {
      for (let dc = -ring; dc <= ring; dc += 1) {
        if (Math.max(Math.abs(dr), Math.abs(dc)) === ring && (grid[row + dr]?.[col + dc] ?? 0) >= sea) return ring;
      }
    }
  }
  return SEA_SEARCH_RADIUS;
}

/** Noms des grands ensembles : la mer la plus ouverte et le massif de montagnes. */
function regionNames(grid: number[][], { sea, mountain }: Levels, seed: number, board: LabelBoard): LabelItem[] {
  const random = seeded(seed + 307);
  const labels: LabelItem[] = [];
  const peaks: [number, number][] = [];
  grid.forEach((cells, row) => cells.forEach((height, col) => height >= mountain && peaks.push([col, row])));
  if (peaks.length > 12) {
    const col = peaks.reduce((sum, p) => sum + p[0], 0) / peaks.length;
    const bottom = Math.max(...peaks.map((p) => p[1]));
    const [x, y] = center(col, bottom + 2);
    const text = withArticle('Monts ', placeName(random));
    const points = board.place(x, y, text, RANGE_NAME_SIZE);
    if (points) labels.push({ kind: 'label', id: newId(), text, points, size: RANGE_NAME_SIZE, font: 'display' });
  }
  const woods: [number, number][] = [];
  grid.forEach((cells, row) => cells.forEach((height, col) => height >= sea && height < mountain && moistureAt(col, row, seed) >= FOREST_MOISTURE && woods.push([col, row])));
  if (woods.length > 20) {
    const meanCol = woods.reduce((sum, p) => sum + p[0], 0) / woods.length;
    const meanRow = woods.reduce((sum, p) => sum + p[1], 0) / woods.length;
    const clear = woods.filter(([col, row]) => grid[row]![col]! < (sea + mountain) / 2);
    const [bestCol, bestRow] = (clear.length > 0 ? clear : woods).reduce((best, cell) => (Math.hypot(cell[0] - meanCol, cell[1] - meanRow) < Math.hypot(best[0] - meanCol, best[1] - meanRow) ? cell : best));
    const [x, y] = center(bestCol, bestRow);
    const text = withArticle('Bois ', placeName(random));
    const points = board.place(x, y, text, 34);
    if (points) labels.push({ kind: 'label', id: newId(), text, points, size: 34, font: 'display' });
  }
  let best: { col: number; row: number; distance: number } | undefined;
  for (let i = 0; i < SEA_CANDIDATES; i += 1) {
    const col = 20 + Math.floor(random() * (COLS - 80));
    const row = 8 + Math.floor(random() * (ROWS - 16));
    if (grid[row]![col]! >= sea) continue;
    const distance = landDistance(grid, sea, col, row);
    if (!best || distance > best.distance) best = { col, row, distance };
  }
  if (best) {
    const [x, y] = center(best.col, best.row);
    const text = withArticle('Mer ', placeName(random));
    const points = board.place(x, y, text, SEA_NAME_SIZE);
    if (points) labels.push({ kind: 'label', id: newId(), text, points, size: SEA_NAME_SIZE, font: 'display' });
  }
  return labels;
}

const LAKE_SPACING = 22;
const LAKE_MIN_SEA_DISTANCE = 5;
const ISLET_SPACING = 14;
const ISLET_MIN_DISTANCE = 5;
const ISLET_MAX_DISTANCE = 14;
const LAKE_NAME_SIZE = 30;

function seaDistance(grid: number[][], sea: number, col: number, row: number, limit: number): number {
  for (let ring = 1; ring <= limit; ring += 1) {
    for (let dr = -ring; dr <= ring; dr += 1) {
      for (let dc = -ring; dc <= ring; dc += 1) {
        if (Math.max(Math.abs(dr), Math.abs(dc)) === ring && (grid[row + dr]?.[col + dc] ?? 0) < sea) return ring;
      }
    }
  }
  return limit;
}

/** Applique une bosse (îlot) ou un creux (lac) elliptique et irrégulier autour d'une case. */
function shapeBlob(grid: number[][], col: number, row: number, radius: number, random: () => number, apply: (height: number, closeness: number) => number): void {
  const aspect = 0.6 + random() * 0.8;
  const angle = random() * Math.PI;
  const phase = random() * Math.PI * 2;
  const reach = Math.ceil(radius * 1.6);
  for (let dr = -reach; dr <= reach; dr += 1) {
    for (let dc = -reach; dc <= reach; dc += 1) {
      const u = dc * Math.cos(angle) + dr * Math.sin(angle);
      const v = (-dc * Math.sin(angle) + dr * Math.cos(angle)) / aspect;
      const theta = Math.atan2(v, u);
      const limit = radius * (0.8 + 0.25 * Math.sin(3 * theta + phase) + 0.1 * Math.sin(5 * theta));
      const closeness = 1 - Math.hypot(u, v) / limit;
      const cell = grid[row + dr];
      if (closeness > 0 && cell && cell[col + dc] !== undefined) cell[col + dc] = apply(cell[col + dc]!, closeness);
    }
  }
}

/** Des lacs à l'intérieur des terres et des îlots au large : sans eux, la terre n'est qu'une seule masse. Renvoie le centre des lacs. */
function addWaterFeatures(grid: number[][], { sea, mountain }: Levels, seed: number, shape: MapShape): Point[] {
  const random = seeded(seed + 509);
  const lakes: Point[] = [];
  const lakeCount = shape === 'archipelago' ? 1 : 2 + Math.floor(random() * 2);
  for (let attempt = 0; attempt < 200 && lakes.length < lakeCount; attempt += 1) {
    const col = 12 + Math.floor(random() * (COLS - 24));
    const row = 10 + Math.floor(random() * (ROWS - 20));
    const height = grid[row]![col]!;
    if (height < sea + 0.06 || height >= mountain) continue;
    if (seaDistance(grid, sea, col, row, LAKE_MIN_SEA_DISTANCE + 2) < LAKE_MIN_SEA_DISTANCE) continue;
    const spot = center(col, row);
    if (lakes.some(([x, y]) => Math.hypot(x - spot[0], y - spot[1]) < LAKE_SPACING * CELL)) continue;
    shapeBlob(grid, col, row, 2.5 + random() * 2, random, (value, closeness) => Math.min(value, sea - 0.01 - closeness * 0.05));
    lakes.push(spot);
  }
  const islets: Point[] = [];
  const isletCount = shape === 'archipelago' ? 2 : 4 + Math.floor(random() * 3);
  for (let attempt = 0; attempt < 300 && islets.length < isletCount; attempt += 1) {
    const col = SEA_MARGIN + 3 + Math.floor(random() * (COLS - 2 * (SEA_MARGIN + 3)));
    const row = SEA_MARGIN + 3 + Math.floor(random() * (ROWS - 2 * (SEA_MARGIN + 3)));
    if (grid[row]![col]! >= sea) continue;
    const away = landDistance(grid, sea, col, row);
    if (away < ISLET_MIN_DISTANCE || away > ISLET_MAX_DISTANCE) continue;
    if (islets.some(([ic, ir]) => Math.hypot(ic - col, ir - row) < ISLET_SPACING)) continue;
    shapeBlob(grid, col, row, 1.6 + random() * 2.6, random, (value, closeness) => Math.max(value, sea + 0.04 + closeness * 0.1));
    islets.push([col, row]);
  }
  return lakes;
}

function lakeNames(lakes: Point[], seed: number, board: LabelBoard): LabelItem[] {
  const random = seeded(seed + 613);
  return lakes.slice(0, 1).flatMap(([x, y]) => {
    const text = withArticle('Lac ', placeName(random));
    const points = board.place(x, y, text, LAKE_NAME_SIZE);
    return points ? [{ kind: 'label' as const, id: newId(), text, points, size: LAKE_NAME_SIZE, font: 'display' as const }] : [];
  });
}

export interface GeneratedWorld {
  items: DrawItem[];
  places: GeneratedPlace[];
}

/** Carte entière à partir d'un simple nombre : la même graine donne toujours la même carte. */
export function generateWorld(seed: number, shape: MapShape): GeneratedWorld {
  const grid = heightGrid(seed, shape);
  const { landShare } = SHAPES[shape];
  const levels: Levels = {
    sea: seaLevelFor(grid, landShare),
    mountain: seaLevelFor(grid, landShare * MOUNTAIN_SHARE),
    snow: seaLevelFor(grid, landShare * SNOW_SHARE),
  };
  const lakes = addWaterFeatures(grid, levels, seed, shape);
  const townStamps = towns(grid, levels, seed);
  const board = new LabelBoard();
  const places = namedTowns(townStamps, seed, board);
  const isLand = (col: number, row: number) => grid[row]![col]! >= levels.sea;
  const height = (col: number, row: number) => grid[row]![col]!;
  const items = [
    ...runsOf(grid, isLand, 'land'),
    ...runsOf(grid, (col, row) => isLand(col, row) && moistureAt(col, row, seed) >= FOREST_MOISTURE && height(col, row) < levels.mountain, 'forest'),
    ...runsOf(grid, (col, row) => height(col, row) >= levels.mountain, 'mountain'),
    ...runsOf(grid, (col, row) => height(col, row) >= levels.snow, 'snow'),
    ...rivers(grid, levels, seed),
    ...reliefStamps(grid, levels, seed),
    ...regionNames(grid, levels, seed, board),
    ...lakeNames(lakes, seed, board),
    ...hamlets(grid, levels, seed, townStamps, board),
  ];
  return { items, places };
}

/** La carte seule, villes comprises sous forme de symboles et de noms (sans fiches). */
export function generateMap(seed: number, shape: MapShape): DrawItem[] {
  const { items, places } = generateWorld(seed, shape);
  const random = seeded(seed + 7);
  return [
    ...items,
    ...places.flatMap((place): DrawItem[] => [
      { ...stampAt(place.icon === 'camp' ? 'house' : place.icon, 0, 0, random, 1.3), x: place.x, y: place.y, layer: 'front' },
      { kind: 'label', id: newId(), text: place.name, points: [[place.x - 80, place.y + NAME_OFFSET], [place.x + 80, place.y + NAME_OFFSET]], size: NAME_SIZE, font: 'display' },
    ]),
  ];
}
