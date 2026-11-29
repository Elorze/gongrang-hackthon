-- Step 3: Rice Dynamic Payout App integration, Semi/Rice user bindings,
-- and idempotent payout outbox / receipt tracking.

CREATE TABLE IF NOT EXISTS user_rice_bindings (
  user_id TEXT PRIMARY KEY,
  semi_sub TEXT NULL,
  semi_handle TEXT NULL,
  rice_user_id TEXT NULL,
  rice_handle TEXT NULL,
  rice_display_name TEXT NULL,
  bound_via TEXT NOT NULL DEFAULT 'manual'
    CHECK (bound_via IN ('semi_oauth', 'manual')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_user_rice_bindings_semi_sub_unique
  ON user_rice_bindings(semi_sub)
  WHERE semi_sub IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_user_rice_bindings_rice_user_id
  ON user_rice_bindings(rice_user_id)
  WHERE rice_user_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS rice_payouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  external_payout_id TEXT NOT NULL UNIQUE,
  source_type TEXT NOT NULL
    CHECK (source_type IN ('bounty', 'demand', 'admin_grant')),
  source_id TEXT NULL,
  reference_id TEXT NULL,
  recipient_user_id TEXT NOT NULL,
  operator_id TEXT NULL,
  amount BIGINT NOT NULL CHECK (amount > 0),
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'awaiting_recipient', 'succeeded', 'failed')),
  rice_user_id TEXT NULL,
  rice_handle TEXT NULL,
  rice_display_name TEXT NULL,
  rice_tx_id TEXT NULL,
  note TEXT NULL,
  error_code TEXT NULL,
  error_message TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rice_payouts_source
  ON rice_payouts(source_type, source_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_rice_payouts_reference
  ON rice_payouts(reference_id, created_at DESC)
  WHERE reference_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_rice_payouts_recipient_status
  ON rice_payouts(recipient_user_id, status, created_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS idx_rice_payouts_rice_tx_unique
  ON rice_payouts(rice_tx_id)
  WHERE rice_tx_id IS NOT NULL;

-- Allow dynamic follow-up bonus payouts per task while keeping provider_tx_id unique.
ALTER TABLE point_ledger DROP CONSTRAINT IF EXISTS point_ledger_kind_check;
ALTER TABLE point_ledger ADD CONSTRAINT point_ledger_kind_check
  CHECK (kind IN (
    'admin_grant',
    'rice_deposit',
    'escrow_lock',
    'escrow_refund',
    'task_reward',
    'task_bonus',
    'enterprise_escrow_lock',
    'enterprise_escrow_refund',
    'enterprise_task_reward',
    'enterprise_task_bonus'
  ));

DROP INDEX IF EXISTS idx_point_ledger_bounty_settlement_unique;
DROP INDEX IF EXISTS idx_point_ledger_demand_reward_unique;
