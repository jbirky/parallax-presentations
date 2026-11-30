-- Live presenting and audience polls (services/live-sessions.js): each live
-- session, the polls it has opened and their votes, so a restart keeps them.
-- A voter is a hash of the random id their phone keeps, made per session.
-- Sessions are deleted 30 days after they start, with their polls and votes,
-- and with the presentation or account they belong to.
CREATE TABLE IF NOT EXISTS live_sessions (
  code            TEXT PRIMARY KEY,
  presentation_id UUID NOT NULL REFERENCES presentations(id) ON DELETE CASCADE,
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  owner_id        UUID,
  max_voters      INTEGER NOT NULL,
  current_slide   INTEGER NOT NULL DEFAULT 0,
  unlocked        INTEGER[] NOT NULL DEFAULT '{0}',
  active_poll     TEXT,
  started_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_active     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at        TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_live_sessions_started ON live_sessions(started_at);
CREATE INDEX IF NOT EXISTS idx_live_sessions_presentation ON live_sessions(presentation_id);

CREATE TABLE IF NOT EXISTS live_polls (
  code     TEXT NOT NULL REFERENCES live_sessions(code) ON DELETE CASCADE,
  poll_id  TEXT NOT NULL,
  question JSONB NOT NULL,
  state    TEXT NOT NULL CHECK (state IN ('open', 'closed', 'revealed')),
  PRIMARY KEY (code, poll_id)
);

CREATE TABLE IF NOT EXISTS live_votes (
  code       TEXT NOT NULL,
  poll_id    TEXT NOT NULL,
  voter      TEXT NOT NULL,
  choices    INTEGER[] NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (code, poll_id, voter),
  FOREIGN KEY (code, poll_id) REFERENCES live_polls(code, poll_id) ON DELETE CASCADE
);
