import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type pg from 'pg';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/api/app.ts';
import { listenAccessChanges } from '../src/collab/server.ts';
import { DATABASE_URL, freshDatabase, testKeys } from './helpers.ts';

describe.skipIf(!DATABASE_URL)('Partage (Epic 8)', () => {
  let pool: pg.Pool;
  let app: FastifyInstance;
  let owner: string;
  let guest: string;

  beforeAll(async () => {
    const keys = await testKeys();
    pool = await freshDatabase();
    app = await buildApp({ pool, verify: keys.verify, corsOrigins: [], logger: false });
    owner = await keys.sign('owner', 'owner@example.org');
    guest = await keys.sign('guest', 'guest@example.org');
  });
  afterAll(async () => {
    await app.close();
    await pool.end();
  });
  beforeEach(async () => {
    await pool.query('TRUNCATE users, books, book_members, records, documents, invitations, document_versions CASCADE');
    await call(owner, 'POST', '/books/book-1/sync', { since: 0, changes: [{ table: 'books', id: 'book-1', fields: { title: 'Les Veilleurs' }, clocks: { title: 1 } }] });
  });

  const call = (token: string, method: 'GET' | 'POST' | 'PATCH' | 'DELETE', url: string, payload?: object) =>
    app.inject({ method, url, headers: { authorization: `Bearer ${token}` }, ...(payload ? { payload } : {}) });

  async function invite(role: 'reader' | 'editor' = 'editor') {
    const response = await call(owner, 'POST', '/books/book-1/invitations', { role });
    expect(response.statusCode).toBe(200);
    return response.json<{ id: string; token: string }>();
  }

  it('une invitation ne sert qu’une fois et seul le propriétaire en crée', async () => {
    const { token } = await invite();
    expect((await call(guest, 'POST', '/books/book-1/invitations', { role: 'editor' })).statusCode).toBe(403);
    const joined = await call(guest, 'POST', '/invitations/accept', { token });
    expect(joined.json()).toMatchObject({ status: 'joined', bookId: 'book-1', role: 'editor' });
    const again = await call(guest, 'POST', '/invitations/accept', { token });
    expect(again.statusCode).toBe(410);
    expect(again.json()).toMatchObject({ status: 'used' });
    const books = await call(guest, 'GET', '/books');
    expect(books.json()).toEqual([{ id: 'book-1', role: 'editor' }]);
  });

  it('refuse une invitation expirée ou annulée', async () => {
    const expired = await invite();
    await pool.query("UPDATE invitations SET expires_at = now() - interval '1 minute' WHERE id = $1", [expired.id]);
    expect((await call(guest, 'POST', '/invitations/accept', { token: expired.token })).json()).toMatchObject({ status: 'expired' });
    const cancelled = await invite();
    expect((await call(guest, 'DELETE', `/books/book-1/invitations/${cancelled.id}`)).statusCode).toBe(403);
    expect((await call(owner, 'DELETE', `/books/book-1/invitations/${cancelled.id}`)).statusCode).toBe(204);
    expect((await call(guest, 'POST', '/invitations/accept', { token: cancelled.token })).json()).toMatchObject({ status: 'unknown' });
  });

  it('un lecteur ne peut pas écrire et ne reçoit jamais les éléments secrets', async () => {
    await call(owner, 'POST', '/books/book-1/sync', {
      since: 0,
      changes: [
        { table: 'pins', id: 'pin-open', fields: { x: 0.1, secret: false }, clocks: { x: 1, secret: 1 } },
        { table: 'pins', id: 'pin-secret', fields: { x: 0.2, secret: true, label: 'Repaire' }, clocks: { x: 1, secret: 1, label: 1 } },
      ],
    });
    const { token } = await invite('reader');
    await call(guest, 'POST', '/invitations/accept', { token });
    const write = await call(guest, 'POST', '/books/book-1/sync', { since: 0, changes: [{ table: 'pins', id: 'pin-x', fields: { x: 1 }, clocks: { x: 2 } }] });
    expect(write.statusCode).toBe(403);
    const pulled = (await call(guest, 'POST', '/books/book-1/sync', { since: 0, changes: [] })).json<{ records: { id: string; data: object; deleted: boolean }[] }>();
    const secret = pulled.records.find((r) => r.id === 'pin-secret')!;
    expect(secret).toMatchObject({ data: {}, deleted: true });
    expect(JSON.stringify(pulled)).not.toContain('Repaire');
    expect(pulled.records.find((r) => r.id === 'pin-open')?.deleted).toBe(false);
  });

  it('seul le propriétaire supprime le livre, change les rôles et retire, avec révocation immédiate', async () => {
    const { token } = await invite('editor');
    await call(guest, 'POST', '/invitations/accept', { token });
    const deletion = await call(guest, 'POST', '/books/book-1/sync', { since: 0, changes: [{ table: 'books', id: 'book-1', fields: {}, clocks: { _deleted: 99 } }] });
    expect(deletion.statusCode).toBe(403);

    const notified: string[] = [];
    const stop = await listenAccessChanges(pool, (bookId) => notified.push(bookId));
    expect((await call(guest, 'PATCH', '/books/book-1/members/owner', { role: 'reader' })).statusCode).toBe(403);
    expect((await call(owner, 'PATCH', '/books/book-1/members/guest', { role: 'reader' })).statusCode).toBe(204);
    const members = (await call(guest, 'GET', '/books/book-1/members')).json<{ userId: string; role: string }[]>();
    expect(members.map((m) => [m.userId, m.role])).toEqual([['owner', 'owner'], ['guest', 'reader']]);
    expect((await call(owner, 'DELETE', '/books/book-1/members/guest')).statusCode).toBe(204);
    expect((await call(guest, 'POST', '/books/book-1/sync', { since: 0, changes: [] })).statusCode).toBe(403);
    await new Promise((resolve) => setTimeout(resolve, 100));
    await stop();
    expect(notified).toEqual(['book-1', 'book-1']);
  });

  it('liste et sert les versions d’un chapitre aux seuls membres', async () => {
    await pool.query("INSERT INTO document_versions (name, book_id, data, author_id) VALUES ('book/book-1/chapter/ch-1', 'book-1', '\\x0102', 'owner')");
    const list = (await call(owner, 'GET', '/books/book-1/chapters/ch-1/versions')).json<{ id: string; author: string }[]>();
    expect(list).toHaveLength(1);
    expect(list[0]!.author).toBe('owner');
    const data = await call(owner, 'GET', `/books/book-1/chapters/ch-1/versions/${list[0]!.id}`);
    expect(data.rawPayload).toEqual(Buffer.from([1, 2]));
    expect((await call(guest, 'GET', '/books/book-1/chapters/ch-1/versions')).statusCode).toBe(403);
  });
});
