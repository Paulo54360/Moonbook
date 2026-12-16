import type { FogReveal } from '@moonbook/shared';
import type { Point } from './drawingTypes';
import { pointInPolygon } from './drawingOps';

function inside(point: Point, reveal: FogReveal): boolean {
  if (reveal.kind === 'circle') {
    const [center] = reveal.points;
    return center !== undefined && Math.hypot(point[0] - center[0], point[1] - center[1]) <= (reveal.radius ?? 0);
  }
  return pointInPolygon(point, reveal.points);
}

/** Un point est visible si la dernière zone qui le couvre le révèle (les voiles postérieurs l'emportent). */
export function isRevealed(point: Point, reveals: FogReveal[]): boolean {
  let visible = false;
  for (const reveal of reveals) {
    if (inside(point, reveal)) visible = !reveal.hide;
  }
  return visible;
}
