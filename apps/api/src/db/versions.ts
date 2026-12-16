import type pg from 'pg';

const SNAPSHOT_EVERY_MINUTES = 10;
const KEEP_DAYS = 90;

/** Un instantané au plus toutes les 10 minutes par chapitre ; l'auteur est celui de la dernière modification. */
export async function snapshotDocument(db: pg.Pool, name: string, bookId: string, data: Uint8Array, authorId: string | undefined): Promise<void> {
  await db.query(
    `INSERT INTO document_versions (name, book_id, data, author_id)
     SELECT $1, $2, $3, $4
     WHERE NOT EXISTS (SELECT 1 FROM document_versions WHERE name = $1 AND created_at > now() - make_interval(mins => $5))`,
    [name, bookId, Buffer.from(data), authorId ?? null, SNAPSHOT_EVERY_MINUTES],
  );
  await db.query('DELETE FROM document_versions WHERE name = $1 AND created_at < now() - make_interval(days => $2)', [name, KEEP_DAYS]);
}

export async function listVersions(db: pg.Pool, name: string) {
  const rows = await db.query<{ id: string; created_at: Date; author: string | null }>(
    `SELECT v.id, v.created_at, COALESCE(u.display_name, split_part(u.email, '@', 1)) AS author
     FROM document_versions v LEFT JOIN users u ON u.id = v.author_id WHERE v.name = $1 ORDER BY v.created_at DESC LIMIT 200`,
    [name],
  );
  return rows.rows.map((row) => ({ id: row.id, createdAt: row.created_at.toISOString(), author: row.author }));
}

export async function readVersion(db: pg.Pool, name: string, id: string): Promise<Buffer | undefined> {
  return (await db.query<{ data: Buffer }>('SELECT data FROM document_versions WHERE name = $1 AND id = $2', [name, id])).rows[0]?.data;
}
