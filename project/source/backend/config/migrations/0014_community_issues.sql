-- Community self-organized deliberation issues, versioned proposals,
-- separate understanding/stance confirmations, anonymous-capable concerns,
-- versioned trial decisions, voluntary single-claimer actions, and field feedback.

CREATE TABLE IF NOT EXISTS community_issues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NULL UNIQUE,
  title TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  verified_facts TEXT NOT NULL,
  discussion_scope TEXT NOT NULL,
  stakeholders TEXT[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'discussing'
    CHECK (status IN ('discussing', 'trialing', 'archived')),
  convener_id TEXT NOT NULL,
  next_review_date TEXT NULL,
  review_outcome TEXT NULL
    CHECK (review_outcome IS NULL OR review_outcome IN ('continue', 'adjust', 'end_and_archive')),
  review_conclusion TEXT NULL,
  reviewed_at TIMESTAMPTZ NULL,
  archived_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_community_issues_status_updated
  ON community_issues(status, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_community_issues_convener
  ON community_issues(convener_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS issue_proposals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  issue_id UUID NOT NULL REFERENCES community_issues(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  root_proposal_id UUID NULL REFERENCES issue_proposals(id) ON DELETE SET NULL,
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
  is_latest BOOLEAN NOT NULL DEFAULT TRUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'discussing'
    CHECK (status IN ('discussing', 'trial_approved', 'deferred')),
  defer_reason TEXT NULL,
  adopted_concern_ids UUID[] NOT NULL DEFAULT '{}',
  revision_note TEXT NULL,
  author_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (issue_id, code, version)
);

CREATE INDEX IF NOT EXISTS idx_issue_proposals_issue_latest
  ON issue_proposals(issue_id, is_latest, code, version DESC);

CREATE TABLE IF NOT EXISTS issue_proposal_stances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  issue_id UUID NOT NULL REFERENCES community_issues(id) ON DELETE CASCADE,
  proposal_id UUID NOT NULL REFERENCES issue_proposals(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  understood BOOLEAN NOT NULL DEFAULT FALSE,
  stance TEXT NULL CHECK (stance IS NULL OR stance IN ('support', 'reserve', 'oppose')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (proposal_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_issue_proposal_stances_issue
  ON issue_proposal_stances(issue_id, proposal_id);

CREATE TABLE IF NOT EXISTS issue_concerns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  issue_id UUID NOT NULL REFERENCES community_issues(id) ON DELETE CASCADE,
  proposal_id UUID NULL REFERENCES issue_proposals(id) ON DELETE SET NULL,
  author_id TEXT NOT NULL,
  is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
  kind TEXT NOT NULL DEFAULT 'concern'
    CHECK (kind IN ('concern', 'oppose', 'supplement')),
  content TEXT NOT NULL,
  response_text TEXT NULL,
  response_author_id TEXT NULL,
  responded_at TIMESTAMPTZ NULL,
  adopted_proposal_id UUID NULL REFERENCES issue_proposals(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_issue_concerns_issue_created
  ON issue_concerns(issue_id, created_at DESC);

CREATE TABLE IF NOT EXISTS issue_decisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  issue_id UUID NOT NULL REFERENCES community_issues(id) ON DELETE CASCADE,
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
  proposal_id UUID NOT NULL REFERENCES issue_proposals(id) ON DELETE RESTRICT,
  title TEXT NOT NULL,
  conditions TEXT NOT NULL,
  next_review_date TEXT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (issue_id, version)
);

CREATE INDEX IF NOT EXISTS idx_issue_decisions_issue_active
  ON issue_decisions(issue_id, is_active, version DESC);

CREATE TABLE IF NOT EXISTS issue_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  issue_id UUID NOT NULL REFERENCES community_issues(id) ON DELETE CASCADE,
  decision_id UUID NOT NULL REFERENCES issue_decisions(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  conditions TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'claimed', 'completed')),
  claimer_id TEXT NULL,
  claimed_at TIMESTAMPTZ NULL,
  completed_at TIMESTAMPTZ NULL,
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_issue_actions_issue_created
  ON issue_actions(issue_id, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_issue_actions_claimer
  ON issue_actions(claimer_id, updated_at DESC)
  WHERE claimer_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS issue_action_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action_id UUID NOT NULL REFERENCES issue_actions(id) ON DELETE CASCADE,
  issue_id UUID NOT NULL REFERENCES community_issues(id) ON DELETE CASCADE,
  author_id TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'feedback'
    CHECK (kind IN ('feedback', 'claim', 'release', 'complete')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_issue_action_feedback_action_created
  ON issue_action_feedback(action_id, created_at ASC);
