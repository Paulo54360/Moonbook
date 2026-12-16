import { useCallback, useEffect, useRef, useState } from 'react';
import { db } from '../../db/db';
import { now } from '../../lib/id';
import type { DrawItem } from './drawingTypes';
import { History } from './drawingOps';

/** Dessin d'une carte : chaque geste est enregistré aussitôt et annulable (Story 4.6). */
export function useDrawing(mapId: string, bookId: string, stored: DrawItem[]) {
  const history = useRef(new History(100));
  const current = useRef(stored);
  useEffect(() => {
    current.current = stored;
  }, [stored]);
  const [flags, setFlags] = useState({ canUndo: false, canRedo: false });

  const persist = useCallback(
    async (items: DrawItem[]) => {
      current.current = items;
      setFlags({ canUndo: history.current.canUndo, canRedo: history.current.canRedo });
      await db.drawings.put({ mapId, bookId, items, updatedAt: now() });
    },
    [mapId, bookId],
  );

  /** Les gestes partent toujours de l'état le plus récent, même avant la relecture de la base. */
  const commit = useCallback(
    (change: (items: DrawItem[]) => DrawItem[]) => {
      history.current.push(current.current);
      void persist(change(current.current));
    },
    [persist],
  );

  const undo = useCallback(() => {
    const previous = history.current.undo(current.current);
    if (previous) void persist(previous);
  }, [persist]);

  const redo = useCallback(() => {
    const next = history.current.redo(current.current);
    if (next) void persist(next);
  }, [persist]);

  return { commit, undo, redo, ...flags };
}
