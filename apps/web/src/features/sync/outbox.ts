import type { Transaction } from 'dexie';
import { SYNC_TABLES, type SyncTable } from '@moonbook/shared';
import { db, type OutboxEntry } from '../../db/db';
import { getSession } from '../account/session';

const REMOTE = Symbol('moonbook.remote');
const pending = new WeakMap<Transaction, Map<string, OutboxEntry>>();
const listeners = new Set<() => void>();
const flushing = new Set<Promise<void>>();

type Row = Record<string, unknown>;

export function clockKey(table: string, id: string): string {
  return `${table}:${id}`;
}

/** Marque une transaction comme application de changements venus du serveur : rien n'est renvoyé. */
export function markRemote(transaction: Transaction): void {
  (transaction as unknown as Record<symbol, boolean>)[REMOTE] = true;
}

function isRemote(transaction: Transaction): boolean {
  return (transaction as unknown as Record<symbol, boolean>)[REMOTE] === true;
}

/** Attend que les dernières écritures locales soient dans la file d'envoi. */
export async function outboxSettled(): Promise<void> {
  while (flushing.size) await Promise.allSettled([...flushing]);
}

export function onLocalChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function rowKey(table: SyncTable, row: Row): string {
  return String(table === 'drawings' ? row.mapId : row.id);
}

export function rowBookId(table: SyncTable, row: Row): string {
  return String(table === 'books' ? row.id : row.bookId);
}

export function syncableFields(table: SyncTable, row: Row): Row {
  if (table !== 'assets') return row;
  const { blob: _blob, ...rest } = row;
  return rest;
}

function enqueue(transaction: Transaction, entry: OutboxEntry): void {
  let batch = pending.get(transaction);
  if (!batch) {
    batch = new Map();
    pending.set(transaction, batch);
    const entries = batch;
    transaction.on('complete', () => {
      const flush = flushBatch([...entries.values()]).finally(() => flushing.delete(flush));
      flushing.add(flush);
    });
  }
  const key = clockKey(entry.table, entry.id);
  const previous = batch.get(key);
  batch.set(key, previous ? { ...entry, fields: { ...previous.fields, ...entry.fields }, clocks: { ...previous.clocks, ...entry.clocks } } : entry);
}

async function flushBatch(entries: OutboxEntry[]): Promise<void> {
  await db.transaction('rw', [db.outbox, db.fieldClocks, db.pendingUploads], async (tx) => {
    markRemote(tx);
    await db.outbox.bulkAdd(entries);
    for (const entry of entries) {
      const key = clockKey(entry.table, entry.id);
      const current = await db.fieldClocks.get(key);
      await db.fieldClocks.put({ key, clocks: { ...current?.clocks, ...entry.clocks } });
      if (entry.table === 'assets' && !entry.clocks._deleted && 'mime' in entry.fields) await db.pendingUploads.put({ id: entry.id, bookId: entry.bookId });
    }
  });
  listeners.forEach((listener) => listener());
}

function clocksFor(fields: Row, at: number): Record<string, number> {
  return Object.fromEntries(Object.keys(fields).map((field) => [field, at]));
}

/** Toute écriture locale d'un auteur connecté devient un changement à envoyer, champ par champ (Story 7.4). */
export function installOutboxHooks(): void {
  for (const table of SYNC_TABLES) {
    const dexieTable = db.table(table);
    dexieTable.hook('creating', function (_key, obj, transaction) {
      if (!getSession() || isRemote(transaction)) return;
      const row = obj as Row;
      const fields = syncableFields(table, row);
      enqueue(transaction, { table, id: rowKey(table, row), bookId: rowBookId(table, row), fields, clocks: clocksFor(fields, Date.now()) });
    });
    dexieTable.hook('updating', function (modifications, _key, obj, transaction) {
      if (!getSession() || isRemote(transaction)) return;
      const row = obj as Row;
      const changed = Object.fromEntries(Object.keys(modifications as Row).map((path) => [path.split('.')[0]!, (modifications as Row)[path] ?? row[path.split('.')[0]!]]));
      const fields = syncableFields(table, changed);
      if (Object.keys(fields).length === 0) return;
      enqueue(transaction, { table, id: rowKey(table, row), bookId: rowBookId(table, row), fields, clocks: clocksFor(fields, Date.now()) });
    });
    dexieTable.hook('deleting', function (_key, obj, transaction) {
      if (!getSession() || isRemote(transaction)) return;
      const row = obj as Row;
      enqueue(transaction, { table, id: rowKey(table, row), bookId: rowBookId(table, row), fields: {}, clocks: { _deleted: Date.now() } });
    });
  }
}
