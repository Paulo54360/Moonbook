import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type pg from 'pg';
import * as Y from 'yjs';
import { HocuspocusProvider } from '@hocuspocus/provider';
import { chapterDocumentName } from '@moonbook/shared';
import { createCollabServer } from '../src/collab/server.ts';
import { requireBookRole } from '../src/db/access.ts';
import { DATABASE_URL, freshDatabase, testKeys } from './helpers.ts';

const PORT = 18091;

function connect(name: string, token: string) {
  const document = new Y.Doc();
  const provider = new HocuspocusProvider({ url: `ws://127.0.0.1:${PORT}`, name, document, token });
  return { document, provider };
}

function until(check: () => boolean, timeout = 5000): Promise<void> {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const tick = () => (check() ? resolve() : Date.now() - started > timeout ? reject(new Error('délai dépassé')) : setTimeout(tick, 50));
    tick();
  });
}

describe.skipIf(!DATABASE_URL)('serveur Yjs', () => {
  let pool: pg.Pool;
  let server: ReturnType<typeof createCollabServer>;
  let sign: Awaited<ReturnType<typeof testKeys>>['sign'];

  beforeAll(async () => {
    const keys = await testKeys();
    sign = keys.sign;
    pool = await freshDatabase();
    await requireBookRole(pool, 'book-1', { userId: 'u1', email: 'u1@test.dev' }, 'owner', true);
    server = createCollabServer({ pool, verify: keys.verify, port: PORT });
    await server.listen();
  });
  afterAll(async () => {
    await server.destroy();
    await pool.end();
  });

  it('synchronise deux appareils et persiste le document', async () => {
    const name = chapterDocumentName('book-1', 'chapter-1');
    const token = await sign('u1');
    const a = connect(name, token);
    const b = connect(name, token);
    a.document.getText('t').insert(0, 'La nuit tombait.');
    await until(() => b.document.getText('t').toString() === 'La nuit tombait.');
    a.provider.destroy();
    b.provider.destroy();
    await until(() => false, 2500).catch(() => undefined);
    const stored = await pool.query('SELECT count(*)::int AS n FROM documents WHERE name = $1', [name]);
    expect(stored.rows[0].n).toBe(1);
  });

  it('refuse un auteur sans droit sur le livre', async () => {
    let failed = false;
    const intruder = new HocuspocusProvider({
      url: `ws://127.0.0.1:${PORT}`,
      name: chapterDocumentName('book-1', 'chapter-1'),
      document: new Y.Doc(),
      token: await sign('u2'),
      onAuthenticationFailed: () => {
        failed = true;
      },
    });
    await until(() => failed);
    intruder.destroy();
    expect(failed).toBe(true);
  });
});
