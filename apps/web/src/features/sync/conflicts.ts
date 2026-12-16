import type { SyncTable } from '@moonbook/shared';
import { db, type SyncConflict } from '../../db/db';
import { newId, now } from '../../lib/id';

const HISTORY_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;

/** Champs éditables par l'auteur pouvant faire l'objet d'un conflit explicite (Story 8.5). Le texte des chapitres fusionne par Yjs. */
export const CONFLICT_FIELDS: Partial<Record<SyncTable, readonly string[]>> = {
  books: ['title', 'pitch', 'style'],
  sheets: ['name', 'role', 'description'],
  notes: ['text'],
  plots: ['title', 'steps'],
  pins: ['category', 'presences'],
};

export function isConflictField(table: SyncTable, field: string): boolean {
  return Boolean(CONFLICT_FIELDS[table]?.includes(field));
}

export function valuesEqual(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function conflictId(table: SyncTable, recordId: string, field: string): string {
  return `${table}:${recordId}:${field}`;
}

export function formatConflictValue(value: unknown): string {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.map((item) => (typeof item === 'string' ? item : JSON.stringify(item))).join(', ');
  if (value === null || value === undefined) return '';
  return JSON.stringify(value);
}

/** Applique le choix de l'auteur (garder sa version, celle du serveur, ou une fusion) et archive l'autre version 30 jours. */
export async function resolveConflict(
  conflict: SyncConflict,
  choice: 'local' | 'remote' | 'merged',
  mergedText?: string,
): Promise<void> {
  const chosenValue = choice === 'local' ? conflict.localValue : choice === 'remote' ? conflict.remoteValue : mergedText ?? '';
  const discardedValue = choice === 'local' ? conflict.remoteValue : conflict.localValue;
  const resolvedAt = now();
  const table = db.table(conflict.table);

  await table.update(conflict.recordId, { [conflict.field]: chosenValue, updatedAt: resolvedAt });
  await db.transaction('rw', [db.conflicts, db.conflictHistory], async () => {
    await db.conflicts.delete(conflict.id);
    await db.conflictHistory.put({
      id: newId(),
      bookId: conflict.bookId,
      table: conflict.table,
      recordId: conflict.recordId,
      field: conflict.field,
      discardedValue,
      resolvedAt,
      expiresAt: resolvedAt + HISTORY_RETENTION_MS,
    });
  });
}

export async function pruneExpiredConflictHistory(): Promise<void> {
  await db.conflictHistory.where('expiresAt').below(now()).delete();
}
