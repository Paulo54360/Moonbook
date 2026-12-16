import { Server } from '@hocuspocus/server';
import { Database } from '@hocuspocus/extension-database';
import type pg from 'pg';
import { parseDocumentName } from '@moonbook/shared';
import { bearer, type TokenVerifier } from '../auth/verify.ts';
import { requireBookRole } from '../db/access.ts';
import { ACCESS_CHANNEL } from '../db/members.ts';
import { snapshotDocument } from '../db/versions.ts';

export { ACCESS_CHANNEL };

/** Serveur Yjs (Hocuspocus) : un document par chapitre, persisté dans Postgres (Story 7.5). */
export function createCollabServer(options: { pool: pg.Pool; verify: TokenVerifier; port: number }) {
  const { pool, verify } = options;
  const lastAuthor = new Map<string, string>();
  const server = new Server({
    port: options.port,
    quiet: true,
    debounce: 2000,
    maxDebounce: 10000,
    extensions: [
      new Database({
        fetch: async ({ documentName }) => {
          const row = (await pool.query<{ data: Buffer }>('SELECT data FROM documents WHERE name = $1', [documentName])).rows[0];
          return row ? new Uint8Array(row.data) : null;
        },
        store: async ({ documentName, state }) => {
          const parsed = parseDocumentName(documentName);
          if (!parsed) return;
          await pool.query(
            'INSERT INTO documents (name, book_id, data, updated_at) VALUES ($1, $2, $3, now()) ON CONFLICT (name) DO UPDATE SET data = EXCLUDED.data, updated_at = now()',
            [documentName, parsed.bookId, Buffer.from(state)],
          );
          await snapshotDocument(pool, documentName, parsed.bookId, state, lastAuthor.get(documentName));
        },
      }),
    ],
    async onChange({ documentName, context }) {
      const userId = (context as { userId?: string } | undefined)?.userId;
      if (userId) lastAuthor.set(documentName, userId);
    },
    async afterUnloadDocument({ documentName }) {
      lastAuthor.delete(documentName);
    },
    async onAuthenticate({ token, documentName, connectionConfig }) {
      const parsed = parseDocumentName(documentName);
      if (!parsed) throw new Error('document inconnu');
      const identity = await verify(bearer(`Bearer ${token}`) ?? '');
      const role = await requireBookRole(pool, parsed.bookId, identity, 'reader');
      connectionConfig.readOnly = role === 'reader';
      return { userId: identity.userId, bookId: parsed.bookId, role };
    },
  });
  return server;
}

/** Quand un droit change (retrait d'un collaborateur), les connexions du livre sont fermées puis rouvertes avec les nouveaux droits. */
export async function listenAccessChanges(pool: pg.Pool, onBookChanged: (bookId: string) => void): Promise<() => Promise<void>> {
  const client = await pool.connect();
  client.on('notification', (message) => {
    if (message.channel === ACCESS_CHANNEL && message.payload) onBookChanged(message.payload);
  });
  await client.query(`LISTEN ${ACCESS_CHANNEL}`);
  return async () => {
    await client.query(`UNLISTEN ${ACCESS_CHANNEL}`);
    client.release();
  };
}
