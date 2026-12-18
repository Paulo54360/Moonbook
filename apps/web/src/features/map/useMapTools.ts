import { useState } from 'react';
import type { FogReveal, MapDoc } from '@moonbook/shared';
import { newId } from '../../lib/id';
import type { DrawItem, PathStyle, Point, SculptMode, Terrain } from './drawingTypes';
import { isClosedLoop, polylineLength, scatterStamps } from './drawingOps';
import { addFogReveals } from './maps';

export type Tool = 'pan' | 'select' | 'measure' | 'place' | 'move' | 'brush' | 'fill' | 'eraser' | 'stamp' | 'path' | 'sculpt' | 'label' | 'region' | 'fogReveal' | 'fogHide' | 'fogPolygon';
export const DRAW_TOOLS: Tool[] = ['select', 'brush', 'sculpt', 'fill', 'eraser', 'stamp', 'path', 'label', 'region'];
const FREEHAND: Tool[] = ['brush', 'sculpt', 'fill', 'eraser', 'path', 'label', 'region', 'fogReveal', 'fogHide', 'fogPolygon'];
const MIN_GAP = 4;

export interface ToolSettings {
  terrain: Terrain;
  size: number;
  opacity: number;
  stamp: string;
  pathStyle: PathStyle;
  sculpt: SculptMode;
}

interface Callbacks {
  commit: (change: (items: DrawItem[]) => DrawItem[]) => void;
  onTap: (tool: Tool, point: Point) => void;
  onLabel: (points: Point[]) => void;
  onRegion: (points: Point[]) => void;
}

/** Traduit un geste sur la carte en élément de dessin, selon l'outil actif. */
export function useMapTools(map: MapDoc, tool: Tool, settings: ToolSettings, callbacks: Callbacks) {
  const [draft, setDraft] = useState<Point[] | null>(null);
  const freehand = FREEHAND.includes(tool);
  const scale = Math.max(map.width, map.height) / 1000;

  function start(point: Point) {
    if (freehand) setDraft([point]);
  }

  function extend(point: Point) {
    setDraft((current) => {
      if (!current) return current;
      const last = current[current.length - 1]!;
      return Math.hypot(point[0] - last[0], point[1] - last[1]) < MIN_GAP * scale ? current : [...current, point];
    });
  }

  function finishFog(points: Point[]) {
    const radius = settings.size * scale;
    const reveals: FogReveal[] =
      tool === 'fogPolygon' && points.length > 2
        ? [{ kind: 'polygon', points }]
        : points.filter((_, i) => i % 2 === 0).map((p) => ({ kind: 'circle', points: [p], radius, hide: tool === 'fogHide' }));
    void addFogReveals(map.id, reveals);
  }

  function finish(point: Point) {
    const points = draft;
    setDraft(null);
    if (!freehand) return callbacks.onTap(tool, point);
    if (!points) return;
    const { commit } = callbacks;
    const size = settings.size * scale;
    const seed = Math.floor(Math.random() * 1e9);
    switch (tool) {
      case 'brush':
        commit((items) => [
          ...items,
          ...(isClosedLoop(points, size) ? [{ kind: 'fill' as const, terrain: settings.terrain, opacity: settings.opacity, points }] : []),
          { kind: 'brush', terrain: settings.terrain, size, opacity: settings.opacity, points },
          ...scatterStamps(settings.terrain, points, size, seed),
        ]);
        return;
      case 'sculpt':
        commit((items) => [...items, { kind: 'height', mode: settings.sculpt, size, points }]);
        return;
      case 'fill':
        if (points.length > 2) commit((items) => [...items, { kind: 'fill', terrain: settings.terrain, opacity: settings.opacity, points }]);
        return;
      case 'eraser': {
        const touched = (p: Point) => points.some((e) => Math.hypot(e[0] - p[0], e[1] - p[1]) < size / 2);
        commit((items) => [
          ...items.filter((item) => (item.kind === 'stamp' ? !touched([item.x, item.y]) : item.kind === 'brush' || !item.points.some(touched))),
          ...(map.kind === 'drawn' ? [{ kind: 'brush' as const, terrain: 'erase' as const, size, opacity: 1, points }] : []),
        ]);
        return;
      }
      case 'path':
        if (points.length > 1) commit((items) => [...items, { kind: 'path', id: newId(), style: settings.pathStyle, width: Math.max(2, size / 6), points, seed }]);
        return;
      case 'label':
        if (polylineLength(points) > 20 * scale) callbacks.onLabel(points);
        return;
      case 'region':
        if (points.length > 2) callbacks.onRegion(points);
        return;
      default:
        finishFog(points);
    }
  }

  return { draft, freehand, start, extend, finish, cancel: () => setDraft(null) };
}
