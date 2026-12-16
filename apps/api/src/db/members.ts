import { createHash, randomBytes, randomUUID } from 'node:crypto';
import type pg from 'pg';
import type { BookRole } from '@moonbook/shared';
import type { Identity } from '../auth/verify.ts';
import { ensureUser } from './access.ts';

export const ACCESS_CHANNEL = 'moonbook_access';
const INVITATION_DAYS = 7;

export type InvitationOutcome = { status: 'joined'; bookId: string; role: BookRole } | { status: 'expired' | 'used' | 'unknown' };

const hashToken = (token: string) => createHash('sha256').update(token).digest();

export async function createInvitation(db: pg.Pool, bookId: string, by: string, role: 'reader' | 'editor', email?: string) {
  const token = randomBytes(32).toString('base64url');
  const id = randomUUID();
  const expires = (await db.query<{ expires_at: Date }>(
    `INSERT INTO invitations (id, book_id, token_hash, role, email, created_by, expires_at)
     VALUES ($1, $2, $3, $4, $5, $6, now() + make_interval(days => $7)) RETURNING expires_at`,
    [id, bookId, hashToken(token), role, email ?? null, by, INVITATION_DAYS],
  )).rows[0]!.expires_at;
  return { id, token, role, expiresAt: expires.toISOString() };
}

export async function listInvitations(db: pg.Pool, bookId: string) {
  const rows = await db.query<{ id: string; role: string; email: string | null; expires_at: Date }>(
    'SELECT id, role, email, expires_at FROM invitations WHERE book_id = $1 AND used_at IS NULL AND expires_at > now() ORDER BY created_at',
    [bookId],
  );
  return rows.rows.map((row) => ({ id: row.id, role: row.role, email: row.email, expiresAt: row.expires_at.toISOString() }));
}

export async function cancelInvitation(db: pg.Pool, bookId: string, invitationId: string): Promise<boolean> {
  return Boolean((await db.query('DELETE FROM invitations WHERE id = $1 AND book_id = $2 AND used_at IS NULL', [invitationId, bookId])).rowCount);
}

/** Usage unique : la ligne est verrouillée le temps de l'acceptation. Un membre existant garde le meilleur des deux rôles. */
export async function acceptInvitation(db: pg.Pool, token: string, identity: Identity): Promise<InvitationOutcome> {
  await ensureUser(db, identity);
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const invitation = (await client.query<{ id: string; book_id: string; role: BookRole; used_at: Date | null; expired: boolean }>(
      'SELECT id, book_id, role, used_at, expires_at <= now() AS expired FROM invitations WHERE token_hash = $1 FOR UPDATE',
      [hashToken(token)],
    )).rows[0];
    if (!invitation) return await rollback(client, 'unknown');
    if (invitation.used_at) return await rollback(client, 'used');
    if (invitation.expired) return await rollback(client, 'expired');
    await client.query('UPDATE invitations SET used_at = now(), used_by = $2 WHERE id = $1', [invitation.id, identity.userId]);
    const role = (await client.query<{ role: BookRole }>(
      `INSERT INTO book_members (book_id, user_id, role) VALUES ($1, $2, $3)
       ON CONFLICT (book_id, user_id) DO UPDATE SET role = CASE WHEN book_members.role IN ('owner', 'editor') THEN book_members.role ELSE EXCLUDED.role END
       RETURNING role`,
      [invitation.book_id, identity.userId, invitation.role],
    )).rows[0]!.role;
    await client.query('COMMIT');
    return { status: 'joined', bookId: invitation.book_id, role };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function rollback(client: pg.PoolClient, status: 'expired' | 'used' | 'unknown'): Promise<InvitationOutcome> {
  await client.query('ROLLBACK');
  return { status };
}

export async function listMembers(db: pg.Pool, bookId: string) {
  const rows = await db.query<{ user_id: string; role: BookRole; email: string; display_name: string | null }>(
    `SELECT m.user_id, m.role, u.email, u.display_name FROM book_members m JOIN users u ON u.id = m.user_id
     WHERE m.book_id = $1 ORDER BY CASE m.role WHEN 'owner' THEN 0 WHEN 'editor' THEN 1 ELSE 2 END, u.email`,
    [bookId],
  );
  return rows.rows.map((row) => ({ userId: row.user_id, role: row.role, email: row.email, name: row.display_name ?? row.email.split('@')[0] }));
}

/** Le rôle du propriétaire ne se change pas ici ; toute modification prévient le serveur Yjs (Story 8.2). */
export async function setMemberRole(db: pg.Pool, bookId: string, userId: string, role: 'reader' | 'editor'): Promise<boolean> {
  const updated = await db.query("UPDATE book_members SET role = $3 WHERE book_id = $1 AND user_id = $2 AND role <> 'owner'", [bookId, userId, role]);
  if (updated.rowCount) await notifyAccess(db, bookId);
  return Boolean(updated.rowCount);
}

/** Le texte déjà écrit reste : seuls les droits disparaissent. */
export async function removeMember(db: pg.Pool, bookId: string, userId: string): Promise<boolean> {
  const removed = await db.query("DELETE FROM book_members WHERE book_id = $1 AND user_id = $2 AND role <> 'owner'", [bookId, userId]);
  if (removed.rowCount) await notifyAccess(db, bookId);
  return Boolean(removed.rowCount);
}

export async function notifyAccess(db: pg.Pool, bookId: string): Promise<void> {
  await db.query('SELECT pg_notify($1, $2)', [ACCESS_CHANNEL, bookId]);
}
