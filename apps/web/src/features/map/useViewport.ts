import { useEffect, useRef, useState, type RefObject } from 'react';
import type { Point } from './drawingTypes';
import type { Bounds } from './selection';

export interface View {
  x: number;
  y: number;
  scale: number;
  animate: boolean;
}

const MIN_SCALE = 0.02;
const MAX_SCALE = 8;

function clampScale(scale: number): number {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
}

/** Déplacement et zoom au toucher (pincement) et à la souris (molette, glisser). */
export function useViewport(container: RefObject<HTMLElement | null>, area: Bounds, panEnabled: boolean) {
  const [view, setView] = useState<View>({ x: 0, y: 0, scale: 1, animate: false });
  const pointers = useRef(new Map<number, Point>());
  const last = useRef<{ center: Point; distance: number } | null>(null);
  const fitted = useRef(false);

  const fit = (animate = false) => {
    const rect = container.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const scale = clampScale(Math.min(rect.width / area.width, rect.height / area.height));
    setView({ scale, x: (rect.width - area.width * scale) / 2 - area.x * scale, y: (rect.height - area.height * scale) / 2 - area.y * scale, animate });
  };

  useEffect(() => {
    if (fitted.current || !container.current || container.current.getBoundingClientRect().width === 0) return;
    fitted.current = true;
    fit();
  });

  useEffect(() => {
    const element = container.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => {
      const rect = entry?.contentRect;
      if (fitted.current || !rect || rect.width === 0) return;
      fitted.current = true;
      const scale = clampScale(Math.min(rect.width / area.width, rect.height / area.height));
      setView({ scale, x: (rect.width - area.width * scale) / 2 - area.x * scale, y: (rect.height - area.height * scale) / 2 - area.y * scale, animate: false });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [container, area.width, area.height]);

  const toMap = (clientX: number, clientY: number): Point => {
    const rect = container.current!.getBoundingClientRect();
    return [(clientX - rect.left - view.x) / view.scale, (clientY - rect.top - view.y) / view.scale];
  };

  const zoomAt = (factor: number, clientX?: number, clientY?: number) => {
    setView((v) => {
      const rect = container.current?.getBoundingClientRect();
      const cx = clientX !== undefined && rect ? clientX - rect.left : (rect?.width ?? 0) / 2;
      const cy = clientY !== undefined && rect ? clientY - rect.top : (rect?.height ?? 0) / 2;
      const scale = clampScale(v.scale * factor);
      const ratio = scale / v.scale;
      return { scale, x: cx - (cx - v.x) * ratio, y: cy - (cy - v.y) * ratio, animate: clientX === undefined };
    });
  };

  /** Zoom doux vers un point de la carte (seul mouvement décoratif, UX-DR15). */
  const focusOn = (point: Point, scale?: number) => {
    const rect = container.current?.getBoundingClientRect();
    if (!rect) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    setView((v) => {
      const target = clampScale(scale ?? Math.max(v.scale, Math.min(rect.width / area.width, rect.height / area.height) * 2.5));
      return { scale: target, x: rect.width / 2 - point[0] * target, y: rect.height * 0.35 - point[1] * target, animate: !reduced };
    });
  };

  const handlers = {
    onWheel: (event: React.WheelEvent) => {
      zoomAt(event.deltaY < 0 ? 1.15 : 1 / 1.15, event.clientX, event.clientY);
    },
    onPointerDown: (event: React.PointerEvent) => {
      pointers.current.set(event.pointerId, [event.clientX, event.clientY]);
      last.current = null;
    },
    onPointerMove: (event: React.PointerEvent) => {
      if (event.buttons === 0) pointers.current.clear();
      if (!pointers.current.has(event.pointerId)) return false;
      pointers.current.set(event.pointerId, [event.clientX, event.clientY]);
      const points = [...pointers.current.values()];
      if (points.length === 2) {
        const [a, b] = points as [Point, Point];
        const center: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const distance = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (last.current) {
          const previous = last.current;
          setView((v) => {
            const rect = container.current!.getBoundingClientRect();
            const scale = clampScale(v.scale * (distance / previous.distance));
            const ratio = scale / v.scale;
            const cx = center[0] - rect.left;
            const cy = center[1] - rect.top;
            return { scale, x: cx - (cx - v.x) * ratio + (center[0] - previous.center[0]), y: cy - (cy - v.y) * ratio + (center[1] - previous.center[1]), animate: false };
          });
        }
        last.current = { center, distance };
        return true;
      }
      if (points.length === 1 && panEnabled) {
        setView((v) => ({ ...v, x: v.x + event.movementX, y: v.y + event.movementY, animate: false }));
        return true;
      }
      return false;
    },
    onPointerUp: (event: React.PointerEvent) => {
      pointers.current.delete(event.pointerId);
      last.current = null;
    },
  };

  return { view, toMap, zoomAt, fit, focusOn, handlers, multiTouch: () => pointers.current.size > 1 };
}
