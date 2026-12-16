import type pg from 'pg';
import { mergeRecord, SYNC_TABLES, type BookRole, type MergedRecord, type SyncChange, type SyncRecord, type SyncResponse } from '@moonbook/shared';

export { mergeRecord };

export const MAX_CHANGES = 500;
const PULL_LIMIT = 1000;

type Stored = Pick<MergedRecord, 'data' | 'clocks'>;

export function validChange(change: SyncChange): boolean {
  return (
    (SYNC_TABLES as readonly string[]).includes(change.table) &&
    typeof change.id === 'string' &&
    change.id.length > 0 &&
    change.id.length <= 128 &&
    typeof change.fields === 'object' &&
    change.fields !== null &&
    !Array.isArray(change.fields) &&
    typeof change.clocks === 'object' &&
    change.clocks !== null &&
    !Array.isArray(change.clocks) &&
    !('blob' in change.fields)
  );
}

/** Applique les changements dans l'ordre reçu puis renvoie tout ce qui a changé depuis `since`. */
export async function syncBook(pool: pg.Pool, bookId: string, since: number, changes: SyncChange[], role: BookRole): Promise<SyncResponse> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    if (role !== 'reader') {
      for (const change of changes) {
        const current = (
          await client.query<Stored>('SELECT data, clocks FROM records WHERE book_id = $1 AND table_name = $2 AND id = $3 FOR UPDATE', [bookId, change.table, change.id])
        ).rows[0];
        const merged = mergeRecord(current, change);
        const owned = { ...merged.data, bookId: change.table === 'books' ? undefined : bookId, id: change.table === 'drawings' ? undefined : change.id };
        await client.query(
          `INSERT INTO records (book_id, table_name, id, data, clocks, deleted) VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (book_id, table_name, id) DO UPDATE SET data = EXCLUDED.data, clocks = EXCLUDED.clocks, deleted = EXCLUDED.deleted, seq = nextval('records_seq')`,
          [bookId, change.table, change.id, JSON.stringify(stripUndefined(owned)), JSON.stringify(merged.clocks), merged.deleted],
        );
      }
    }
    const rows = (
      await client.query<{ table_name: SyncRecord['table']; id: string; data: Record<string, unknown>; clocks: Record<string, number>; deleted: boolean; seq: string }>(
        'SELECT table_name, id, data, clocks, deleted, seq FROM records WHERE book_id = $1 AND seq > $2 ORDER BY seq LIMIT $3',
        [bookId, since, PULL_LIMIT],
      )
    ).rows;
    await client.query('COMMIT');
    const records = rows.map((row) => ({ table: row.table_name, id: row.id, data: row.data, clocks: row.clocks, deleted: row.deleted, seq: Number(row.seq) }));
    return { seq: records.at(-1)?.seq ?? since, records: role === 'reader' ? records.map(hideSecret) : records };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/** Story 8.4 : un élément secret n'est jamais transmis à un lecteur ; s'il le devient, le lecteur reçoit sa suppression. */
function hideSecret(record: SyncRecord): SyncRecord {
  if (record.data.secret !== true) return record;
  return { ...record, data: {}, clocks: { _deleted: record.clocks._deleted ?? Date.now() }, deleted: true };
}

function stripUndefined(data: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined));
}
