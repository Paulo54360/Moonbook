import { SYNC_TABLES, type BookRole, type SyncRecord, type SyncTable } from '@moonbook/shared';
import { BOOK_TABLES, db, type OutboxEntry, type SyncConflict } from '../../db/db';
import { validSession } from '../account/oidc';
import { apiUrl } from '../account/session';
import { ApiError, downloadAsset, pushPull, remoteBooks, uploadAsset } from './api';
import { clockKey, markRemote, onLocalChange, outboxSettled, rowBookId, rowKey, syncableFields } from './outbox';
import { setSyncStatus } from './status';
import { syncChapterTexts } from '../collab/chapterSync';
import { conflictId, isConflictField, pruneExpiredConflictHistory, valuesEqual } from './conflicts';

const BATCH = 500;
const PERIOD_MS = 30_000;
const LOCAL_DELAY_MS = 2_000;

type Row = Record<string, unknown>;

/** Supprime localement un livre partagé dont l'accès a été retiré (Story 8.2), sans générer d'outbox. */
async function evictRevokedBook(bookId: string): Promise<void> {
  const tables = [...BOOK_TABLES.map((name) => db.table(name)), db.books, db.syncState, db.bookRoles, db.conflicts, db.outbox];
  await db.transaction('rw', tables, async (tx) => {
    markRemote(tx);
    for (const name of BOOK_TABLES) await db.table(name).where('bookId').equals(bookId).delete();
    await db.books.delete(bookId);
    await db.syncState.delete(bookId);
    await db.bookRoles.delete(bookId);
    await db.conflicts.where('bookId').equals(bookId).delete();
    await db.outbox.where('bookId').equals(bookId).delete();
  });
}

/** Premier envoi d'un livre : tout son contenu local part au serveur, avec les horodatages existants. */
async function seedBook(bookId: string): Promise<void> {
  const entries: OutboxEntry[] = [];
  for (const table of SYNC_TABLES) {
    const rows = (table === 'books' ? await db.books.where('id').equals(bookId).toArray() : await db.table(table).where('bookId').equals(bookId).toArray()) as Row[];
    for (const row of rows) {
      const fields = syncableFields(table, row);
      const at = Number(row.updatedAt ?? row.createdAt ?? Date.now());
      entries.push({ table, id: rowKey(table, row), bookId: rowBookId(table, row), fields, clocks: Object.fromEntries(Object.keys(fields).map((f) => [f, at])) });
    }
  }
  await db.transaction('rw', [db.outbox, db.fieldClocks, db.pendingUploads, db.syncState], async (tx) => {
    markRemote(tx);
    await db.outbox.bulkAdd(entries);
    await db.fieldClocks.bulkPut(entries.map((e) => ({ key: clockKey(e.table, e.id), clocks: e.clocks })));
    await db.pendingUploads.bulkPut(entries.filter((e) => e.table === 'assets').map((e) => ({ id: e.id, bookId })));
    await db.syncState.put({ bookId, seq: 0 });
  });
}

function recordLabelOf(existing: Row | undefined, data: Record<string, unknown>, id: string): string {
  const raw = existing?.name ?? existing?.title ?? data.name ?? data.title ?? existing?.text ?? data.text;
  return typeof raw === 'string' && raw.trim() ? raw.trim().slice(0, 60) : id;
}

/** Applique un enregistrement du serveur champ par champ ; détecte les conflits concurrents sur un même champ (Story 8.5). */
async function applyRecord(bookId: string, record: SyncRecord, localPendingFields: Map<string, { value: unknown; at: number }>): Promise<void> {
  const table = db.table(record.table);
  const key = clockKey(record.table, record.id);
  const local = (await db.fieldClocks.get(key))?.clocks ?? {};
  const lastLocalEdit = Math.max(-Infinity, ...Object.entries(local).filter(([f]) => f !== '_deleted').map(([, at]) => at));
  if (record.deleted) {
    if ((record.clocks._deleted ?? 0) > lastLocalEdit) {
      await table.delete(record.id);
      if (record.table === 'assets') await db.pendingAssets.delete(record.id);
    }
    await db.fieldClocks.put({ key, clocks: { ...local, ...record.clocks } });
    return;
  }
  const existing = (await table.get(record.id)) as Row | undefined;
  const newer = Object.keys(record.clocks).filter((field) => field !== '_deleted' && (record.clocks[field] ?? 0) > (local[field] ?? -Infinity));
  if (!newer.length) return;

  const appliedFields: string[] = [];
  const conflicts: SyncConflict[] = [];
  for (const field of newer) {
    const pending = localPendingFields.get(`${key}:${field}`);
    const remoteValue = record.data[field];
    if (pending && isConflictField(record.table, field) && !valuesEqual(pending.value, remoteValue)) {
      conflicts.push({
        id: conflictId(record.table, record.id, field),
        bookId,
        table: record.table,
        recordId: record.id,
        field,
        recordLabel: recordLabelOf(existing, record.data, record.id),
        localValue: pending.value,
        remoteValue,
        localAt: pending.at,
        remoteAt: record.clocks[field]!,
        createdAt: Date.now(),
      });
      continue;
    }
    appliedFields.push(field);
  }
  if (conflicts.length) await db.conflicts.bulkPut(conflicts);
  if (!appliedFields.length) return;

  const changes = Object.fromEntries(appliedFields.map((field) => [field, record.data[field]]));
  await db.fieldClocks.put({ key, clocks: { ...local, ...Object.fromEntries(appliedFields.map((f) => [f, record.clocks[f]!])) } });
  if (record.table === 'assets') {
    const existingAsset = (await db.assets.get(record.id)) ?? (await db.pendingAssets.get(record.id));
    if (existingAsset && 'blob' in existingAsset) await db.assets.update(record.id, changes);
    else await db.pendingAssets.put({ ...(existingAsset ?? {}), ...changes, id: record.id } as never);
    return;
  }
  const primary = record.table === 'drawings' ? { mapId: record.id } : { id: record.id };
  await table.put({ ...(existing ?? record.data), ...changes, ...primary });
}

async function applyRecords(bookId: string, records: SyncRecord[], localPendingFields: Map<string, { value: unknown; at: number }>): Promise<void> {
  if (!records.length) return;
  const tables = [...new Set(records.map((r) => r.table as SyncTable))].map((t) => db.table(t));
  await db.transaction('rw', [...tables, db.fieldClocks, db.pendingAssets, db.assets, db.conflicts], async (tx) => {
    markRemote(tx);
    for (const record of records) await applyRecord(bookId, record, localPendingFields);
  });
}

async function syncBookRecords(bookId: string, role?: BookRole): Promise<void> {
  if (!(await db.syncState.get(bookId))) {
    if (role === 'reader') await db.syncState.put({ bookId, seq: 0 });
    else await seedBook(bookId);
  }
  for (;;) {
    const state = (await db.syncState.get(bookId))!;
    const batch = role === 'reader' ? [] : await db.outbox.where('bookId').equals(bookId).limit(BATCH).toArray();
    const pendingFields = new Map<string, { value: unknown; at: number }>();
    for (const entry of batch) {
      const k = clockKey(entry.table, entry.id);
      for (const [field, at] of Object.entries(entry.clocks)) {
        if (field !== '_deleted') pendingFields.set(`${k}:${field}`, { value: entry.fields[field], at });
      }
    }
    const response = await pushPull(bookId, state.seq, batch.map(({ table, id, fields, clocks }) => ({ table, id, fields, clocks })));
    await applyRecords(bookId, response.records, pendingFields);
    await db.transaction('rw', [db.outbox, db.syncState], async () => {
      if (batch.length) await db.outbox.bulkDelete(batch.map((e) => e.seq!));
      await db.syncState.put({ bookId, seq: response.seq });
    });
    if (batch.length < BATCH && response.records.length < 1000) return;
  }
}

async function transferAssets(): Promise<void> {
  for (const upload of await db.pendingUploads.toArray()) {
    const asset = await db.assets.get(upload.id);
    if (asset) await uploadAsset(upload.bookId, asset.id, asset.blob);
    await db.pendingUploads.delete(upload.id);
  }
  const waiting = await db.pendingAssets.orderBy('createdAt').reverse().toArray();
  for (const meta of waiting) {
    const blob = await downloadAsset(meta.bookId, meta.id);
    await db.transaction('rw', [db.assets, db.pendingAssets], async (tx) => {
      markRemote(tx);
      await db.assets.put({ ...meta, blob });
      await db.pendingAssets.delete(meta.id);
    });
  }
}

let running: Promise<void> | undefined;

/** Un passage complet : envoi, réception, fichiers, puis textes des chapitres. */
export function syncNow(): Promise<void> {
  running ??= (async () => {
    if (!apiUrl() || !(await validSession())) return setSyncStatus('local');
    if (!navigator.onLine) return setSyncStatus('offline');
    setSyncStatus('syncing');
    try {
      await outboxSettled();
      await pruneExpiredConflictHistory();
      const remoteList = await remoteBooks();
      const remoteRoleMap = new Map(remoteList.map((b) => [b.id, b.role]));
      const previousRoles = await db.bookRoles.toArray();
      for (const prev of previousRoles) {
        if (prev.role !== 'owner' && !remoteRoleMap.has(prev.bookId)) await evictRevokedBook(prev.bookId);
      }
      if (remoteList.length) await db.bookRoles.bulkPut(remoteList.map((b) => ({ bookId: b.id, role: b.role })));
      const local = (await db.books.toArray()).map((b) => b.id);
      const bookIds = [...new Set([...local, ...remoteList.map((b) => b.id)])];
      for (const bookId of bookIds) await syncBookRecords(bookId, remoteRoleMap.get(bookId));
      await transferAssets();
      setSyncStatus('synced');
      await syncChapterTexts(bookIds);
    } catch (error) {
      setSyncStatus(error instanceof ApiError && error.status !== 401 ? 'offline' : 'local');
    }
  })().finally(() => {
    running = undefined;
  });
  return running;
}

/** Synchro en tâche de fond : au démarrage, au retour du réseau, après une modification et toutes les 30 secondes. */
export function startSync(): () => void {
  let timer: number | undefined;
  const soon = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => void syncNow(), LOCAL_DELAY_MS);
  };
  const stopLocal = onLocalChange(soon);
  const interval = window.setInterval(() => void syncNow(), PERIOD_MS);
  const online = () => void syncNow();
  window.addEventListener('online', online);
  void syncNow();
  return () => {
    stopLocal();
    window.clearInterval(interval);
    window.clearTimeout(timer);
    window.removeEventListener('online', online);
  };
}
