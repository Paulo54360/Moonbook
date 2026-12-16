import type pg from 'pg';
import { DefaultAzureCredential } from '@azure/identity';
import type { AssetStore } from '../storage/blobs.ts';

/** Supprime tout ce qui concerne l'auteur côté serveur (Story 7.7). Ses données locales ne sont pas touchées. */
export async function deleteAccount(pool: pg.Pool, store: AssetStore | undefined, userId: string): Promise<void> {
  const owned = (await pool.query<{ id: string }>('SELECT id FROM books WHERE owner_id = $1', [userId])).rows.map((r) => r.id);
  for (const bookId of owned) await store?.deleteBook(bookId);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM books WHERE owner_id = $1', [userId]);
    await client.query('DELETE FROM users WHERE id = $1', [userId]);
    await client.query('INSERT INTO deletion_requests (user_id) VALUES ($1) ON CONFLICT (user_id) DO UPDATE SET requested_at = now(), identity_deleted = false', [userId]);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/** Efface l'identité dans Entra External ID par Microsoft Graph ; sinon la demande reste à traiter sous 30 jours. */
export async function deleteIdentity(pool: pg.Pool, userId: string): Promise<boolean> {
  const token = await new DefaultAzureCredential().getToken('https://graph.microsoft.com/.default');
  const response = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(userId)}`, { method: 'DELETE', headers: { authorization: `Bearer ${token.token}` } });
  const done = response.ok || response.status === 404;
  if (done) await pool.query('UPDATE deletion_requests SET identity_deleted = true WHERE user_id = $1', [userId]);
  return done;
}
