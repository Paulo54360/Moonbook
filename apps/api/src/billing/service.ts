import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import type pg from 'pg';
import type { PlanTier, SubscriptionStatus } from '@moonbook/shared';
import type { Identity } from '../auth/verify.ts';
import { PLAN_LIMITS, TRIAL_DURATION_DAYS, type PaidTier } from './plans.ts';

export class SubscriptionRequiredError extends Error {
  constructor() {
    super('subscription_required');
  }
}

interface SubRow {
  tier: Exclude<PlanTier, 'free'>;
  trial_started_at: Date | null;
  trial_ends_at: Date | null;
  current_period_end: Date | null;
  cancel_at_period_end: boolean;
  provider: 'none' | 'stripe' | 'apple' | 'google';
}

function identityHash(userId: string): string {
  return createHash('sha256').update(`moonbook:trial:${userId}`).digest('hex');
}

function computeStatus(row: SubRow, now = new Date()): SubscriptionStatus {
  let tier: PlanTier = row.tier;
  if (tier === 'trial' && row.trial_ends_at && row.trial_ends_at.getTime() <= now.getTime()) {
    tier = 'expired';
  }
  if ((tier === 'young_writers' || tier === 'experienced_writers') && row.current_period_end && row.current_period_end.getTime() <= now.getTime() && row.cancel_at_period_end) {
    tier = 'expired';
  }
  const effectiveTier = tier === 'trial' ? 'experienced_writers' : tier;
  const trialDaysRemaining =
    tier === 'trial' && row.trial_ends_at
      ? Math.max(0, Math.ceil((row.trial_ends_at.getTime() - now.getTime()) / (24 * 60 * 60 * 1000)))
      : null;
  return {
    tier,
    effectiveTier,
    trialStartedAt: row.trial_started_at?.toISOString() ?? null,
    trialEndsAt: row.trial_ends_at?.toISOString() ?? null,
    trialDaysRemaining,
    currentPeriodEnd: row.current_period_end?.toISOString() ?? null,
    cancelAtPeriodEnd: row.cancel_at_period_end,
    provider: row.provider,
    limits: PLAN_LIMITS[tier],
  };
}

/** Retourne l'abonnement d'un auteur, en démarrant automatiquement son essai de 14 jours à la première connexion (Story 9.2). */
export async function getOrStartSubscription(pool: pg.Pool, identity: Identity): Promise<SubscriptionStatus> {
  await pool.query(
    'INSERT INTO users (id, email) VALUES ($1, $2) ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email',
    [identity.userId, identity.email],
  );
  const existing = await pool.query<SubRow>(
    'SELECT tier, trial_started_at, trial_ends_at, current_period_end, cancel_at_period_end, provider FROM subscriptions WHERE user_id = $1',
    [identity.userId],
  );
  if (existing.rows[0]) return computeStatus(existing.rows[0]);

  const hash = identityHash(identity.userId);
  const consumed = await pool.query('SELECT 1 FROM trial_history WHERE identity_hash = $1', [hash]);
  const now = new Date();
  if (consumed.rowCount && consumed.rowCount > 0) {
    const inserted = await pool.query<SubRow>(
      `INSERT INTO subscriptions (user_id, tier, provider) VALUES ($1, 'expired', 'none')
       ON CONFLICT (user_id) DO UPDATE SET updated_at = now()
       RETURNING tier, trial_started_at, trial_ends_at, current_period_end, cancel_at_period_end, provider`,
      [identity.userId],
    );
    return computeStatus(inserted.rows[0]!, now);
  }

  const trialEnd = new Date(now.getTime() + TRIAL_DURATION_DAYS * 24 * 60 * 60 * 1000);
  await pool.query('INSERT INTO trial_history (identity_hash) VALUES ($1) ON CONFLICT DO NOTHING', [hash]);
  const inserted = await pool.query<SubRow>(
    `INSERT INTO subscriptions (user_id, tier, trial_started_at, trial_ends_at, provider)
     VALUES ($1, 'trial', $2, $3, 'none')
     ON CONFLICT (user_id) DO UPDATE SET updated_at = now()
     RETURNING tier, trial_started_at, trial_ends_at, current_period_end, cancel_at_period_end, provider`,
    [identity.userId, now, trialEnd],
  );
  return computeStatus(inserted.rows[0]!, now);
}

export async function activatePaidSubscription(
  pool: pg.Pool,
  userId: string,
  tier: PaidTier,
  provider: 'stripe' | 'apple' | 'google',
  periodEnd: Date,
  providerSubId?: string,
): Promise<SubscriptionStatus> {
  const row = await pool.query<SubRow>(
    `INSERT INTO subscriptions (user_id, tier, current_period_end, cancel_at_period_end, provider, provider_subscription_id, updated_at)
     VALUES ($1, $2, $3, FALSE, $4, $5, now())
     ON CONFLICT (user_id) DO UPDATE SET
       tier = EXCLUDED.tier,
       current_period_end = EXCLUDED.current_period_end,
       cancel_at_period_end = FALSE,
       provider = EXCLUDED.provider,
       provider_subscription_id = COALESCE(EXCLUDED.provider_subscription_id, subscriptions.provider_subscription_id),
       updated_at = now()
     RETURNING tier, trial_started_at, trial_ends_at, current_period_end, cancel_at_period_end, provider`,
    [userId, tier, periodEnd, provider, providerSubId ?? null],
  );
  return computeStatus(row.rows[0]!);
}

export async function cancelAtPeriodEnd(pool: pg.Pool, identity: Identity): Promise<SubscriptionStatus> {
  await getOrStartSubscription(pool, identity);
  const row = await pool.query<SubRow>(
    `UPDATE subscriptions SET cancel_at_period_end = TRUE, updated_at = now()
     WHERE user_id = $1
     RETURNING tier, trial_started_at, trial_ends_at, current_period_end, cancel_at_period_end, provider`,
    [identity.userId],
  );
  return computeStatus(row.rows[0]!);
}

export async function listUserInvoices(pool: pg.Pool, userId: string) {
  const rows = await pool.query<{ id: string; amount_eur: string; status: string; download_url: string | null; issued_at: Date }>(
    'SELECT id, amount_eur, status, download_url, issued_at FROM billing_invoices WHERE user_id = $1 ORDER BY issued_at DESC LIMIT 50',
    [userId],
  );
  return rows.rows.map((r) => ({
    id: r.id,
    amountEur: Number(r.amount_eur),
    status: r.status,
    downloadUrl: r.download_url ?? undefined,
    date: r.issued_at.toISOString(),
  }));
}

/** Vérification HMAC-SHA256 d'un webhook de paiement (Story 9.3). */
export function verifyWebhookSignature(rawPayload: string, signatureHeader: string | undefined, secret: string): boolean {
  if (!signatureHeader || !secret) return false;
  const expected = createHmac('sha256', secret).update(rawPayload).digest('hex');
  const provided = signatureHeader.replace(/^sha256=/, '').trim();
  if (provided.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(provided, 'utf8'), Buffer.from(expected, 'utf8'));
}

/** Traite un événement webhook de façon idempotente : un même eventId n'est appliqué qu'une seule fois (Story 9.3). */
export async function processWebhookEvent(
  pool: pg.Pool,
  input: {
    eventId: string;
    provider: 'stripe' | 'apple' | 'google';
    eventType: 'subscription.activated' | 'subscription.canceled' | 'subscription.expired';
    userId: string;
    tier?: PaidTier;
    periodEnd?: string;
    invoiceId?: string;
    amountEur?: number;
  },
): Promise<{ applied: boolean }> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const inserted = await client.query(
      'INSERT INTO billing_events (event_id, provider, event_type) VALUES ($1, $2, $3) ON CONFLICT (event_id) DO NOTHING RETURNING event_id',
      [input.eventId, input.provider, input.eventType],
    );
    if (!inserted.rowCount) {
      await client.query('ROLLBACK');
      return { applied: false };
    }
    if (input.eventType === 'subscription.activated' && input.tier) {
      const periodEnd = input.periodEnd ? new Date(input.periodEnd) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      await client.query(
        `INSERT INTO subscriptions (user_id, tier, current_period_end, cancel_at_period_end, provider, updated_at)
         VALUES ($1, $2, $3, FALSE, $4, now())
         ON CONFLICT (user_id) DO UPDATE SET
           tier = EXCLUDED.tier,
           current_period_end = EXCLUDED.current_period_end,
           cancel_at_period_end = FALSE,
           provider = EXCLUDED.provider,
           updated_at = now()`,
        [input.userId, input.tier, periodEnd, input.provider],
      );
      if (input.invoiceId) {
        await client.query(
          `INSERT INTO billing_invoices (id, user_id, amount_eur, status) VALUES ($1, $2, $3, 'paid') ON CONFLICT (id) DO NOTHING`,
          [input.invoiceId, input.userId, input.amountEur ?? PLAN_LIMITS[input.tier].monthlyPriceEur],
        );
      }
    } else if (input.eventType === 'subscription.canceled') {
      await client.query('UPDATE subscriptions SET cancel_at_period_end = TRUE, updated_at = now() WHERE user_id = $1', [input.userId]);
    } else if (input.eventType === 'subscription.expired') {
      await client.query(`UPDATE subscriptions SET tier = 'expired', cancel_at_period_end = FALSE, updated_at = now() WHERE user_id = $1`, [input.userId]);
    }
    await client.query('COMMIT');
    return { applied: true };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
