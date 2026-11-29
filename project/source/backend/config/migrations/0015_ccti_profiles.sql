-- CCTI (Countryside Creator Type Index) profiles & test results bound to user accounts.

CREATE TABLE IF NOT EXISTS ccti_results (
  result_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  answers JSONB NOT NULL,
  personality JSONB NOT NULL,
  profile JSONB NULL,
  energy INTEGER NULL,
  stage TEXT NULL,
  linkage TEXT NULL,
  action TEXT NULL,
  orientation TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ccti_results_user_created
  ON ccti_results(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS ccti_profiles (
  user_id TEXT PRIMARY KEY,
  latest_result_id TEXT NULL REFERENCES ccti_results(result_id) ON DELETE SET NULL,
  answers JSONB NOT NULL,
  personality JSONB NOT NULL,
  energy INTEGER NULL,
  stage TEXT NULL,
  linkage TEXT NULL,
  action TEXT NULL,
  orientation TEXT NULL,
  display_name TEXT NULL,
  city TEXT NULL,
  skills TEXT NULL,
  mode TEXT NULL,
  availability TEXT NULL,
  contact TEXT NULL,
  age TEXT NULL,
  occupation TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ccti_profiles_updated
  ON ccti_profiles(updated_at DESC);
