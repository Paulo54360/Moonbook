import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../../db/db';
import { createSheet } from '../../db/sheets';
import { makeBook, resetDb } from '../../test/helpers';
import { conflictId, pruneExpiredConflictHistory, resolveConflict } from './conflicts';

beforeEach(async () => {
  await resetDb();
});

describe('résolution de conflits (Story 8.5)', () => {
  it('applique la version choisie et conserve l’autre 30 jours dans l’historique', async () => {
    const book = await makeBook();
    const sheet = await createSheet(book.id, 'character', 'Lina');
    const conflict = {
      id: conflictId('sheets', sheet.id, 'role'),
      bookId: book.id,
      table: 'sheets' as const,
      recordId: sheet.id,
      field: 'role',
      recordLabel: 'Lina',
      localValue: 'cartographe',
      remoteValue: 'archéologue',
      localAt: 1000,
      remoteAt: 1050,
      createdAt: 1050,
    };
    await db.conflicts.put(conflict);

    await resolveConflict(conflict, 'merged', 'cartographe et archéologue');

    expect((await db.sheets.get(sheet.id))?.role).toBe('cartographe et archéologue');
    expect(await db.conflicts.count()).toBe(0);
    const history = await db.conflictHistory.toArray();
    expect(history).toHaveLength(1);
    expect(history[0]?.discardedValue).toBe('cartographe');
    expect(history[0]!.expiresAt - history[0]!.resolvedAt).toBe(30 * 24 * 60 * 60 * 1000);
  });

  it('purge l’historique expiré au-delà de 30 jours', async () => {
    const book = await makeBook();
    await db.conflictHistory.put({
      id: 'old',
      bookId: book.id,
      table: 'sheets',
      recordId: 's1',
      field: 'role',
      discardedValue: 'ancien',
      resolvedAt: 100,
      expiresAt: Date.now() - 1000,
    });
    await pruneExpiredConflictHistory();
    expect(await db.conflictHistory.count()).toBe(0);
  });
});
