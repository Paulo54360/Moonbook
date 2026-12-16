import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mergeRecord, type SyncChange, type SyncRecord } from '@moonbook/shared';
import { db } from '../../db/db';
import { createSheet, updateSheet } from '../../db/sheets';
import { saveQuickNote } from '../../db/notes';
import { makeBook, resetDb } from '../../test/helpers';

/** Serveur simulé : même fusion champ par champ que l'API réelle. */
const server = { seq: 0, records: new Map<string, SyncRecord>() };

vi.mock('./api', () => ({
  ApiError: class extends Error {},
  remoteBooks: async () => [...new Set([...server.records.values()].map((r) => String(r.data.bookId ?? r.id)))].map((id) => ({ id, role: 'owner' })),
  uploadAsset: async () => undefined,
  downloadAsset: async () => new Blob(),
  pushPull: async (bookId: string, since: number, changes: SyncChange[]) => {
    for (const change of changes) {
      const key = `${bookId}:${change.table}:${change.id}`;
      const merged = mergeRecord(server.records.get(key), change);
      server.seq += 1;
      server.records.set(key, { table: change.table, id: change.id, data: { ...merged.data, ...(change.table === 'books' ? {} : { bookId }) }, clocks: merged.clocks, deleted: merged.deleted, seq: server.seq });
    }
    const records = [...server.records.entries()].filter(([key, r]) => key.startsWith(`${bookId}:`) && r.seq > since).map(([, r]) => r).sort((a, b) => a.seq - b.seq);
    return { seq: records.at(-1)?.seq ?? since, records };
  },
}));
vi.mock('../account/oidc', () => ({ validSession: async () => ({ accessToken: 't' }) }));
vi.mock('../collab/chapterSync', () => ({ syncChapterTexts: async () => undefined }));
vi.mock('../account/session', async (original) => ({ ...(await original<object>()), apiUrl: () => 'http://api.test', getSession: () => ({ userId: 'u1' }) }));

const { installOutboxHooks, outboxSettled } = await import('./outbox');
const { syncNow } = await import('./engine');
const { resetSyncState } = await import('./reset');
installOutboxHooks();

/** Vider les tables déclenche les crochets de suppression : on efface ensuite la file pour simuler un appareil neuf. */
async function otherDevice() {
  await resetDb();
  await outboxSettled();
  await resetSyncState();
}

beforeEach(async () => {
  server.seq = 0;
  server.records.clear();
  await otherDevice();
});

describe('synchro entre appareils', () => {
  it('retrouve le livre, ses fiches et ses notes sur un autre appareil, avec les mêmes identifiants', async () => {
    const book = await makeBook();
    const sheet = await createSheet(book.id, 'character', 'Lina');
    await saveQuickNote(book.id, 'Le phare est hanté');
    await syncNow();
    await otherDevice();
    await syncNow();
    expect((await db.books.get(book.id))?.title).toBe('Les Veilleurs');
    expect((await db.sheets.get(sheet.id))?.name).toBe('Lina');
    expect(await db.notes.where('bookId').equals(book.id).count()).toBe(1);
    expect(await db.outbox.count()).toBe(0);
  });

  it('fusionne champ par champ : chaque appareil garde sa modification la plus récente', async () => {
    const book = await makeBook();
    const sheet = await createSheet(book.id, 'character', 'Lina');
    await syncNow();
    await updateSheet(sheet.id, { role: 'cartographe' });
    await syncNow();
    const key = `${book.id}:sheets:${sheet.id}`;
    const remote = server.records.get(key)!;
    server.seq += 1;
    server.records.set(key, { ...remote, data: { ...remote.data, name: 'Lina Vale' }, clocks: { ...remote.clocks, name: Date.now() + 1000 }, seq: server.seq });
    await syncNow();
    const merged = await db.sheets.get(sheet.id);
    expect(merged).toMatchObject({ name: 'Lina Vale', role: 'cartographe' });
  });

  it('propage une suppression sans renvoyer les changements reçus', async () => {
    const book = await makeBook();
    const sheet = await createSheet(book.id, 'character', 'Oren');
    await syncNow();
    const key = `${book.id}:sheets:${sheet.id}`;
    const remote = server.records.get(key)!;
    server.seq += 1;
    server.records.set(key, { ...remote, deleted: true, clocks: { ...remote.clocks, _deleted: Date.now() + 1000 }, seq: server.seq });
    await syncNow();
    expect(await db.sheets.get(sheet.id)).toBeUndefined();
    expect(await db.outbox.count()).toBe(0);
  });
});
