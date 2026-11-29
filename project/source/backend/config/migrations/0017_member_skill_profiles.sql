-- Community member skill profiles (one updatable card per member).
-- Read-only join with ccti_profiles is performed at query time; editing a skill profile
-- never modifies ccti_profiles.

CREATE TABLE IF NOT EXISTS member_skill_profiles (
  user_id TEXT PRIMARY KEY,
  headline TEXT NOT NULL,
  bio TEXT NOT NULL,
  tags TEXT[] NOT NULL DEFAULT '{}',
  contact_info TEXT NOT NULL,
  work_mode TEXT NOT NULL DEFAULT 'hybrid'
    CHECK (work_mode IN ('remote', 'onsite', 'hybrid')),
  exchange_mode TEXT NOT NULL DEFAULT 'negotiable'
    CHECK (exchange_mode IN ('volunteer', 'skill_swap', 'rice_paid', 'negotiable')),
  rice_reference BIGINT NULL CHECK (rice_reference IS NULL OR rice_reference > 0),
  location TEXT NULL,
  availability_note TEXT NULL,
  portfolio_url TEXT NULL,
  showcase_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  availability_status TEXT NOT NULL DEFAULT 'available'
    CHECK (availability_status IN ('available', 'busy')),
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_member_skill_profiles_public_order
  ON member_skill_profiles(is_published, availability_status, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_member_skill_profiles_tags_gin
  ON member_skill_profiles USING GIN (tags);
