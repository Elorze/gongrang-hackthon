-- Community bounty tasks & off-chain escrow points ledger (PostgreSQL ACID).
-- Amounts are stored as BIGINT integers to align with future Rice (稻米) integration.

CREATE TABLE IF NOT EXISTS point_wallets (
  user_id TEXT PRIMARY KEY,
  available_balance BIGINT NOT NULL DEFAULT 0 CHECK (available_balance >= 0),
  frozen_balance BIGINT NOT NULL DEFAULT 0 CHECK (frozen_balance >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS community_bounties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  tags TEXT[] NOT NULL DEFAULT '{}',
  reward_amount BIGINT NOT NULL CHECK (reward_amount > 0),
  status TEXT NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'claimed', 'submitted', 'completed', 'cancelled')),
  creator_id TEXT NOT NULL,
  claimer_id TEXT NULL,
  pod_id TEXT NULL,
  proof_text TEXT NULL,
  proof_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  proof_link TEXT NULL,
  review_note TEXT NULL,
  deadline TIMESTAMPTZ NULL,
  claimed_at TIMESTAMPTZ NULL,
  submitted_at TIMESTAMPTZ NULL,
  completed_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_community_bounties_status_created
  ON community_bounties(status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_community_bounties_creator
  ON community_bounties(creator_id, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_community_bounties_claimer
  ON community_bounties(claimer_id, updated_at DESC)
  WHERE claimer_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS point_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  amount BIGINT NOT NULL,
  kind TEXT NOT NULL
    CHECK (kind IN ('admin_grant', 'rice_deposit', 'escrow_lock', 'escrow_refund', 'task_reward')),
  bounty_id UUID NULL REFERENCES community_bounties(id) ON DELETE SET NULL,
  operator_id TEXT NULL,
  note TEXT NULL,
  provider TEXT NOT NULL DEFAULT 'local_db',
  external_order_id TEXT NULL,
  provider_tx_id TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_point_ledger_user_created
  ON point_ledger(user_id, created_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS idx_point_ledger_bounty_settlement_unique
  ON point_ledger(bounty_id, kind)
  WHERE bounty_id IS NOT NULL AND kind IN ('task_reward', 'escrow_refund');

CREATE UNIQUE INDEX IF NOT EXISTS idx_point_ledger_provider_tx_unique
  ON point_ledger(provider, provider_tx_id)
  WHERE provider_tx_id IS NOT NULL;
