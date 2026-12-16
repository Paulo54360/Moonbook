-- Story 9.1 à 9.4 : abonnements, essai de 14 jours, idempotence des webhooks et factures.

CREATE TABLE subscriptions (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  tier TEXT NOT NULL CHECK (tier IN ('trial', 'young_writers', 'experienced_writers', 'expired')),
  trial_started_at TIMESTAMPTZ,
  trial_ends_at TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN NOT NULL DEFAULT FALSE,
  provider TEXT NOT NULL DEFAULT 'none' CHECK (provider IN ('none', 'stripe', 'apple', 'google')),
  provider_customer_id TEXT,
  provider_subscription_id TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Empreinte non réversible (SHA-256) pour empêcher un second essai après suppression de compte (Story 9.2).
CREATE TABLE trial_history (
  identity_hash TEXT PRIMARY KEY,
  consumed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Journal d'idempotence des webhooks de paiement (Story 9.3).
CREATE TABLE billing_events (
  event_id TEXT PRIMARY KEY,
  provider TEXT NOT NULL,
  event_type TEXT NOT NULL,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE billing_invoices (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount_eur NUMERIC(10, 2) NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('paid', 'open', 'void')),
  download_url TEXT,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX billing_invoices_user_idx ON billing_invoices (user_id, issued_at DESC);
