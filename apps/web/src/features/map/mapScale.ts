import type { DistanceUnit, MapDoc, MapScale } from '@moonbook/shared';
import type { Point } from './drawingTypes';
import { polylineLength } from './drawingOps';

export const DISTANCE_UNITS: DistanceUnit[] = ['km', 'mi', 'league'];
const BAR_SHARE = 0.2;
const NICE_STEPS = [1, 2, 5];

/** Distance réelle d'un tracé, d'après l'échelle de la carte. */
export function distanceOf(points: Point[], map: Pick<MapDoc, 'width' | 'scale'>): number | undefined {
  if (!map.scale) return undefined;
  return (polylineLength(points) / map.width) * map.scale.distance;
}

/** Plus grande valeur ronde (1, 2, 5 × 10ⁿ) qui tient dans la part de largeur visée. */
export function niceDistance(maxDistance: number): number {
  const magnitude = 10 ** Math.floor(Math.log10(maxDistance));
  return NICE_STEPS.map((step) => step * magnitude).filter((value) => value <= maxDistance).pop() ?? magnitude;
}

/** Barre d'échelle : sa longueur réelle et sa largeur en pixels de carte. */
export function scaleBar(scale: MapScale, width: number): { distance: number; width: number } {
  const distance = niceDistance(scale.distance * BAR_SHARE);
  return { distance, width: (distance / scale.distance) * width };
}

export function formatDistance(value: number, unit: DistanceUnit, labels: Record<DistanceUnit, string>): string {
  const rounded = value >= 100 ? Math.round(value) : Math.round(value * 10) / 10;
  return `${rounded} ${labels[unit]}`;
}
