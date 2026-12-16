import type { FastifyInstance } from 'fastify';
import type pg from 'pg';
import { z } from 'zod';
import { PLAN_LIMITS, PAID_TIERS } from './plans.ts';
import {
  activatePaidSubscription,
  cancelAtPeriodEnd,
  getOrStartSubscription,
  listUserInvoices,
  processWebhookEvent,
  verifyWebhookSignature,
} from './service.ts';

const tierSchema = z.enum(PAID_TIERS);

/** Routes d'abonnement (Stories 9.1 à 9.4). Les clés du prestataire viennent exclusivement de l'environnement / Key Vault. */
export function registerBilling(app: FastifyInstance, pool: pg.Pool, options: { webhookSecret?: string }): void {
  app.get('/billing/plans', async () => Object.values(PLAN_LIMITS));

  app.get('/billing/subscription', async (request) => getOrStartSubscription(pool, request.identity));

  app.post('/billing/checkout', async (request, reply) => {
    const body = z.object({ tier: tierSchema, returnUrl: z.string().url().max(500) }).parse(request.body);
    await getOrStartSubscription(pool, request.identity);
    const checkoutBase = process.env.BILLING_CHECKOUT_URL;
    if (!checkoutBase) {
      return reply.code(503).send({ error: 'billing_unconfigured' });
    }
    const url = new URL(checkoutBase);
    url.searchParams.set('tier', body.tier);
    url.searchParams.set('returnUrl', body.returnUrl);
    return { url: url.toString(), mode: 'redirect' as const };
  });

  app.patch('/billing/subscription', async (request) => {
    const body = z.object({ tier: tierSchema }).parse(request.body);
    const current = await getOrStartSubscription(pool, request.identity);
    const periodEnd = current.currentPeriodEnd ? new Date(current.currentPeriodEnd) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    return activatePaidSubscription(pool, request.identity.userId, body.tier, current.provider === 'none' ? 'stripe' : current.provider, periodEnd);
  });

  app.post('/billing/subscription/cancel', async (request) => cancelAtPeriodEnd(pool, request.identity));

  app.get('/billing/invoices', async (request) => listUserInvoices(pool, request.identity.userId));

  void options;
}

/** Route webhook publique vérifiée par signature HMAC-SHA256 (Story 9.3). */
export function registerBillingWebhooks(app: FastifyInstance, pool: pg.Pool, webhookSecret?: string): void {
  app.post('/billing/webhooks/:provider', async (request, reply) => {
    const { provider } = z.object({ provider: z.enum(['stripe', 'apple', 'google']) }).parse(request.params);
    const secret = webhookSecret ?? process.env.BILLING_WEBHOOK_SECRET ?? '';
    const rawBody = JSON.stringify(request.body ?? {});
    const signature = typeof request.headers['x-moonbook-signature'] === 'string' ? request.headers['x-moonbook-signature'] : undefined;
    if (!verifyWebhookSignature(rawBody, signature, secret)) {
      return reply.code(401).send({ error: 'invalid_signature' });
    }
    const payload = z
      .object({
        eventId: z.string().min(1).max(128),
        eventType: z.enum(['subscription.activated', 'subscription.canceled', 'subscription.expired']),
        userId: z.string().min(1).max(128),
        tier: tierSchema.optional(),
        periodEnd: z.string().datetime().optional(),
        invoiceId: z.string().min(1).max(128).optional(),
        amountEur: z.number().nonnegative().optional(),
      })
      .parse(request.body);
    return processWebhookEvent(pool, { ...payload, provider });
  });
}
