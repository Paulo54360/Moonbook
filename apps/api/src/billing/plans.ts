import type { PlanLimits, PlanTier } from '@moonbook/shared';

/**
 * Configuration unique côté serveur des paliers Moonbook (Story 9.1).
 * [ASSUMPTION] Les prix et plafonds ci-dessous sont des valeurs par défaut à valider par Paulo avant mise en production.
 */
export const PLAN_LIMITS: Record<PlanTier, PlanLimits> = {
  free: {
    tier: 'free',
    monthlyPriceEur: 0,
    maxBooks: 1,
    maxStorageMb: 100,
    maxCollaboratorsPerBook: 0,
    syncEnabled: false,
    collabEnabled: false,
    advancedMapsEnabled: true,
  },
  trial: {
    tier: 'trial',
    monthlyPriceEur: 0,
    maxBooks: null,
    maxStorageMb: 5120,
    maxCollaboratorsPerBook: 10,
    syncEnabled: true,
    collabEnabled: true,
    advancedMapsEnabled: true,
  },
  young_writers: {
    tier: 'young_writers',
    monthlyPriceEur: 4.9,
    maxBooks: 3,
    maxStorageMb: 500,
    maxCollaboratorsPerBook: 1,
    syncEnabled: true,
    collabEnabled: true,
    advancedMapsEnabled: true,
  },
  experienced_writers: {
    tier: 'experienced_writers',
    monthlyPriceEur: 9.9,
    maxBooks: null,
    maxStorageMb: 5120,
    maxCollaboratorsPerBook: 10,
    syncEnabled: true,
    collabEnabled: true,
    advancedMapsEnabled: true,
  },
  expired: {
    tier: 'expired',
    monthlyPriceEur: 0,
    maxBooks: 1,
    maxStorageMb: 0,
    maxCollaboratorsPerBook: 0,
    syncEnabled: false,
    collabEnabled: false,
    advancedMapsEnabled: true,
  },
};

export const TRIAL_DURATION_DAYS = 14;
export const PAID_TIERS = ['young_writers', 'experienced_writers'] as const;
export type PaidTier = (typeof PAID_TIERS)[number];
