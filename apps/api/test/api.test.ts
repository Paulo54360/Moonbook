import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type pg from 'pg';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/api/app.ts';
import { DATABASE_URL, freshDatabase, testKeys } from './helpers.ts';

describe.skipIf(!DATABASE_URL)('API (Postgres réel)', () => {
  let pool: pg.Pool;
  let app: FastifyInstance;
  let sign: Awaited<ReturnType<typeof testKeys>>['sign'];

  beforeAll(async () => {
    const keys = await testKeys();
    sign = keys.sign;
    pool = await freshDatabase();
    app = await buildApp({ pool, verify: keys.verify, corsOrigins: ['http://localhost:5173'], logger: false });
  });
  afterAll(async () => {
    await app.close();
    await pool.end();
  });
  beforeEach(async () => {
    await pool.query('TRUNCATE users, books, book_members, records, documents, deletion_requests CASCADE');
  });

  const sync = async (token: string, bookId: string, body: object) =>
    app.inject({ method: 'POST', url: `/books/${bookId}/sync`, headers: { authorization: `Bearer ${token}` }, payload: body });

  it('refuse un jeton absent, expiré ou pour une autre audience', async () => {
    expect((await app.inject({ method: 'GET', url: '/me' })).statusCode).toBe(401);
    expect((await app.inject({ method: 'GET', url: '/me', headers: { authorization: `Bearer ${await sign('u1', 'a@b.c', { audience: 'autre' })}` } })).statusCode).toBe(401);
    expect((await app.inject({ method: 'GET', url: '/me', headers: { authorization: `Bearer ${await sign('u1', 'a@b.c', { expiresIn: '-1m' })}` } })).statusCode).toBe(401);
    expect((await app.inject({ method: 'GET', url: '/me', headers: { authorization: `Bearer ${await sign('u1')}` } })).statusCode).toBe(200);
  });

  it('synchronise entre deux appareils et conserve les identifiants', async () => {
    const token = await sign('u1');
    const push = await sync(token, 'book-1', { since: 0, changes: [{ table: 'sheets', id: 'sheet-1', fields: { name: 'Lina', kind: 'character' }, clocks: { name: 1, kind: 1 } }] });
    expect(push.statusCode).toBe(200);
    const pull = await sync(token, 'book-1', { since: 0, changes: [] });
    const records = pull.json().records;
    expect(records).toHaveLength(1);
    expect(records[0]).toMatchObject({ table: 'sheets', id: 'sheet-1', data: { name: 'Lina', bookId: 'book-1' } });
    const next = await sync(token, 'book-1', { since: pull.json().seq, changes: [] });
    expect(next.json().records).toHaveLength(0);
  });

  it('isole les livres : un autre auteur n’y accède pas', async () => {
    await sync(await sign('u1'), 'book-1', { since: 0, changes: [{ table: 'notes', id: 'n1', fields: { text: 'secret' }, clocks: { text: 1 } }] });
    const intruder = await sync(await sign('u2'), 'book-1', { since: 0, changes: [] });
    expect(intruder.statusCode).toBe(403);
    const write = await sync(await sign('u2'), 'book-1', { since: 0, changes: [{ table: 'notes', id: 'n1', fields: { text: 'x' }, clocks: { text: 9 } }] });
    expect(write.statusCode).toBe(403);
  });

  it('refuse une table inconnue', async () => {
    const response = await sync(await sign('u1'), 'book-1', { since: 0, changes: [{ table: 'users', id: 'u2', fields: {}, clocks: {} }] });
    expect(response.statusCode).toBe(400);
  });

  it('supprime le compte et ses livres, puis repart de zéro', async () => {
    const token = await sign('u1', 'lina@test.dev');
    await sync(token, 'book-1', { since: 0, changes: [{ table: 'notes', id: 'n1', fields: { text: 'idée' }, clocks: { text: 1 } }] });
    const wrong = await app.inject({ method: 'DELETE', url: '/me', headers: { authorization: `Bearer ${token}` }, payload: { confirmEmail: 'autre@test.dev' } });
    expect(wrong.statusCode).toBe(400);
    const done = await app.inject({ method: 'DELETE', url: '/me', headers: { authorization: `Bearer ${token}` }, payload: { confirmEmail: 'Lina@test.dev' } });
    expect(done.statusCode).toBe(204);
    expect((await pool.query('SELECT count(*)::int AS n FROM records')).rows[0].n).toBe(0);
    expect((await pool.query('SELECT count(*)::int AS n FROM deletion_requests')).rows[0].n).toBe(1);
    const again = await sync(token, 'book-2', { since: 0, changes: [] });
    expect(again.statusCode).toBe(403);
  });
});
