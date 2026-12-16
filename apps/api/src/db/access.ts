import type pg from 'pg';
import type { BookRole } from '@moonbook/shared';
import type { Identity } from '../auth/verify.ts';

const RANK: Record<BookRole, number> = { reader: 1, editor: 2, owner: 3 };

export class ForbiddenError extends Error {}

export async function ensureUser(db: pg.Pool | pg.PoolClient, identity: Identity): Promise<void> {
  await db.query(
    'INSERT INTO users (id, email, display_name) VALUES ($1, $2, $3) ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, display_name = COALESCE(EXCLUDED.display_name, users.display_name)',
    [identity.userId, identity.email, identity.name ?? null],
  );
}

export async function roleOf(db: pg.Pool | pg.PoolClient, bookId: string, userId: string): Promise<BookRole | undefined> {
  const row = (await db.query<{ role: BookRole }>('SELECT role FROM book_members WHERE book_id = $1 AND user_id = $2', [bookId, userId])).rows[0];
  return row?.role;
}

/** Droits vérifiés au niveau du Livre (AD-5). Un livre inconnu est créé au nom de son premier auteur. */
export async function requireBookRole(db: pg.Pool, bookId: string, identity: Identity, minimum: BookRole, createIfMissing = false): Promise<BookRole> {
  await ensureUser(db, identity);
  if (createIfMissing) {
    const created = await db.query('INSERT INTO books (id, owner_id) VALUES ($1, $2) ON CONFLICT (id) DO NOTHING RETURNING id', [bookId, identity.userId]);
    if (created.rowCount) await db.query("INSERT INTO book_members (book_id, user_id, role) VALUES ($1, $2, 'owner')", [bookId, identity.userId]);
  }
  const role = await roleOf(db, bookId, identity.userId);
  if (!role || RANK[role] < RANK[minimum]) throw new ForbiddenError(bookId);
  return role;
}
