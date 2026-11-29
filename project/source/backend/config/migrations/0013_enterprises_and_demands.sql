-- Enterprise profiles, enterprise demand packages, and extended PostgreSQL escrow ledger.

CREATE TABLE IF NOT EXISTS enterprise_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  org_type TEXT NOT NULL
    CHECK (org_type IN ('local_merchant', 'creative_coop', 'partner_company', 'village_org')),
  contact_name TEXT NOT NULL,
  contact_info TEXT NOT NULL,
  location TEXT NULL,
  description TEXT NULL,
  qualification_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected', 'disabled')),
  review_note TEXT NULL,
  reviewed_by TEXT NULL,
  reviewed_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_enterprise_profiles_status_updated
  ON enterprise_profiles(status, updated_at DESC);

CREATE TABLE IF NOT EXISTS enterprise_demands (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enterprise_id UUID NOT NULL REFERENCES enterprise_profiles(id) ON DELETE RESTRICT,
  owner_user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  background TEXT NOT NULL,
  work_mode TEXT NOT NULL
    CHECK (work_mode IN ('remote', 'onsite', 'hybrid')),
  deliverables TEXT NOT NULL,
  provided_resources TEXT NULL,
  acceptance_lead TEXT NOT NULL,
  acceptance_contact TEXT NOT NULL,
  tags TEXT[] NOT NULL DEFAULT '{}',
  reward_amount BIGINT NOT NULL CHECK (reward_amount > 0),
  escrow_amount BIGINT NOT NULL DEFAULT 0 CHECK (escrow_amount >= 0),
  deadline TIMESTAMPTZ NULL,
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'pending_review', 'rejected', 'open', 'claimed', 'submitted', 'completed', 'cancelled')),
  admin_review_note TEXT NULL,
  admin_reviewed_by TEXT NULL,
  admin_reviewed_at TIMESTAMPTZ NULL,
  claimer_id TEXT NULL,
  proof_text TEXT NULL,
  proof_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  proof_link TEXT NULL,
  review_note TEXT NULL,
  claimed_at TIMESTAMPTZ NULL,
  submitted_at TIMESTAMPTZ NULL,
  completed_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_enterprise_demands_status_created
  ON enterprise_demands(status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_enterprise_demands_enterprise_updated
  ON enterprise_demands(enterprise_id, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_enterprise_demands_owner_updated
  ON enterprise_demands(owner_user_id, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_enterprise_demands_claimer_updated
  ON enterprise_demands(claimer_id, updated_at DESC)
  WHERE claimer_id IS NOT NULL;

ALTER TABLE point_ledger
  ADD COLUMN IF NOT EXISTS demand_id UUID NULL REFERENCES enterprise_demands(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_point_ledger_demand_id
  ON point_ledger(demand_id)
  WHERE demand_id IS NOT NULL;

ALTER TABLE point_ledger DROP CONSTRAINT IF EXISTS point_ledger_kind_check;
ALTER TABLE point_ledger ADD CONSTRAINT point_ledger_kind_check
  CHECK (kind IN (
    'admin_grant',
    'rice_deposit',
    'escrow_lock',
    'escrow_refund',
    'task_reward',
    'enterprise_escrow_lock',
    'enterprise_escrow_refund',
    'enterprise_task_reward'
  ));

CREATE UNIQUE INDEX IF NOT EXISTS idx_point_ledger_demand_reward_unique
  ON point_ledger(demand_id, kind)
  WHERE demand_id IS NOT NULL AND kind = 'enterprise_task_reward';
