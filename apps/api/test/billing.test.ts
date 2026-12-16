import { createHmac } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import type pg from 'pg';
import { buildApp } from '../src/api/app.ts';
import { DATABASE_URL, freshDatabase, testKeys } from './helpers.ts';

const WEBHOOK_SECRET = 'test-webhook-secret';

function signWebhook(payload: unknown): string {
  return `sha256=${createHmac('sha256', WEBHOOK_SECRET).update(JSON.stringify(payload)).digest('hex')}`;
}

describe.skipIf(!DATABASE_URL)('abonnement et essai 14 jours (Epic 9)', () => {
  let pool: pg.Pool;
  let app: FastifyInstance;
  let sign: Awaited<ReturnType<typeof testKeys>>['sign'];

  beforeAll(async () => {
    pool = await freshDatabase();
    const keys = await testKeys();
    sign = keys.sign;
    app = await buildApp({ pool, verify: keys.verify, corsOrigins: ['http://localhost:5173'], webhookSecret: WEBHOOK_SECRET, logger: false });
  });

  afterAll(async () => {
    await app.close();
    await pool.end();
  });

  it('démarre un essai de 14 jours à la première connexion et n’en accorde pas un second après suppression', async () => {
    const alice = await sign('alice', 'alice@example.com');
    const first = await app.inject({ method: 'GET', url: '/billing/subscription', headers: { authorization: `Bearer ${alice}` } });
    expect(first.statusCode).toBe(200);
    expect(first.json()).toMatchObject({ tier: 'trial', trialDaysRemaining: 14 });

    const del = await app.inject({ method: 'DELETE', url: '/me', headers: { authorization: `Bearer ${alice}` }, payload: { confirmEmail: 'alice@example.com' } });
    expect(del.statusCode).toBe(204);

    const second = await app.inject({ method: 'GET', url: '/billing/subscription', headers: { authorization: `Bearer ${alice}` } });
    expect(second.statusCode).toBe(200);
    expect(second.json()).toMatchObject({ tier: 'expired', trialDaysRemaining: null });
  });

  it('vérifie la signature HMAC du webhook et traite chaque événement une seule fois', async () => {
    const bob = await sign('bob', 'bob@example.com');
    await app.inject({ method: 'GET', url: '/billing/subscription', headers: { authorization: `Bearer ${bob}` } });

    const payload = {
      eventId: 'evt_001',
      eventType: 'subscription.activated',
      userId: 'bob',
      tier: 'young_writers',
      invoiceId: 'inv_001',
      amountEur: 4.9,
    };
    const bad = await app.inject({ method: 'POST', url: '/billing/webhooks/stripe', headers: { 'x-moonbook-signature': 'sha256=bad' }, payload });
    expect(bad.statusCode).toBe(401);

    const ok1 = await app.inject({ method: 'POST', url: '/billing/webhooks/stripe', headers: { 'x-moonbook-signature': signWebhook(payload) }, payload });
    expect(ok1.statusCode).toBe(200);
    expect(ok1.json()).toEqual({ applied: true });

    const ok2 = await app.inject({ method: 'POST', url: '/billing/webhooks/stripe', headers: { 'x-moonbook-signature': signWebhook(payload) }, payload });
    expect(ok2.statusCode).toBe(200);
    expect(ok2.json()).toEqual({ applied: false });

    const sub = await app.inject({ method: 'GET', url: '/billing/subscription', headers: { authorization: `Bearer ${bob}` } });
    expect(sub.json()).toMatchObject({ tier: 'young_writers', cancelAtPeriodEnd: false });

    const invoices = await app.inject({ method: 'GET', url: '/billing/invoices', headers: { authorization: `Bearer ${bob}` } });
    expect(invoices.json()).toHaveLength(1);
  });

  it('garde l’accès payant jusqu’à la fin de la période après résiliation', async () => {
    const clara = await sign('clara', 'clara@example.com');
    await app.inject({ method: 'GET', url: '/billing/subscription', headers: { authorization: `Bearer ${clara}` } });
    await app.inject({ method: 'PATCH', url: '/billing/subscription', headers: { authorization: `Bearer ${clara}` }, payload: { tier: 'experienced_writers' } });
    const canceled = await app.inject({ method: 'POST', url: '/billing/subscription/cancel', headers: { authorization: `Bearer ${clara}` }, payload: {} });
    expect(canceled.statusCode).toBe(200);
    expect(canceled.json()).toMatchObject({ tier: 'experienced_writers', cancelAtPeriodEnd: true });
  });
});
