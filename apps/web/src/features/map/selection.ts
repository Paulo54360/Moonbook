import type { DrawItem, Point } from './drawingTypes';
import { pointInPolygon } from './drawingOps';

const STAMP_HALF = 20;

export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

function segmentDistance([px, py]: Point, [ax, ay]: Point, [bx, by]: Point): number {
  const length = (bx - ax) ** 2 + (by - ay) ** 2;
  const along = length === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / length));
  return Math.hypot(px - (ax + along * (bx - ax)), py - (ay + along * (by - ay)));
}

export function distanceToPolyline(point: Point, points: Point[]): number {
  if (points.length === 1) return Math.hypot(point[0] - points[0]![0], point[1] - points[0]![1]);
  return Math.min(...points.slice(1).map((end, i) => segmentDistance(point, points[i]!, end)));
}

function isHit(item: DrawItem, point: Point, tolerance: number): boolean {
  switch (item.kind) {
    case 'stamp': {
      const half = STAMP_HALF * item.scale + tolerance;
      return Math.abs(point[0] - item.x) <= half && Math.abs(point[1] - item.y) <= half;
    }
    case 'path':
      return distanceToPolyline(point, item.points) <= item.width / 2 + tolerance;
    case 'label':
      return distanceToPolyline(point, item.points) <= item.size / 2 + tolerance;
    case 'brush':
      return item.terrain !== 'erase' && distanceToPolyline(point, item.points) <= item.size / 2;
    case 'height':
      return distanceToPolyline(point, item.points) <= item.size / 2;
    case 'fill':
      return pointInPolygon(point, item.points);
  }
}

/** Indice de l'élément le plus haut sous le point, ou undefined. */
export function hitItem(items: DrawItem[], point: Point, tolerance: number): number | undefined {
  for (let i = items.length - 1; i >= 0; i -= 1) {
    if (isHit(items[i]!, point, tolerance)) return i;
  }
  return undefined;
}

export function moveItem(item: DrawItem, dx: number, dy: number): DrawItem {
  if (item.kind === 'stamp') return { ...item, x: item.x + dx, y: item.y + dy };
  return { ...item, points: item.points.map(([x, y]): Point => [x + dx, y + dy]) };
}

/** Zone qui contient la carte de départ et tout ce qui a été dessiné, même au-delà : le canevas n'a pas de bord. */
export function contentArea(items: DrawItem[], width: number, height: number, margin: number): Bounds {
  let left = 0;
  let top = 0;
  let right = width;
  let bottom = height;
  for (const item of items) {
    const b = itemBounds(item);
    left = Math.min(left, b.x);
    top = Math.min(top, b.y);
    right = Math.max(right, b.x + b.width);
    bottom = Math.max(bottom, b.y + b.height);
  }
  return { x: left - margin, y: top - margin, width: right - left + margin * 2, height: bottom - top + margin * 2 };
}

export function itemBounds(item: DrawItem): Bounds {
  if (item.kind === 'stamp') {
    const half = STAMP_HALF * item.scale;
    return { x: item.x - half, y: item.y - half, width: half * 2, height: half * 2 };
  }
  const pad = item.kind === 'brush' || item.kind === 'height' ? item.size / 2 : item.kind === 'path' ? item.width / 2 : item.kind === 'label' ? item.size : 0;
  const xs = item.points.map((p) => p[0]);
  const ys = item.points.map((p) => p[1]);
  const x = Math.min(...xs) - pad;
  const y = Math.min(...ys) - pad;
  return { x, y, width: Math.max(...xs) + pad - x, height: Math.max(...ys) + pad - y };
}
