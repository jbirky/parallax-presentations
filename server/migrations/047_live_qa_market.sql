-- Audience questions and the market game (services/live-sessions.js): a
-- session's Q&A ({ id, title, moderate }, or null), its questions and their
-- upvotes, and each phone's part in a market: buyer or seller, with a value or
-- cost. Voters are hashes, as in live_votes; all go with their session.
ALTER TABLE live_sessions ADD COLUMN IF NOT EXISTS qa JSONB;

CREATE TABLE IF NOT EXISTS live_questions (
  code     TEXT NOT NULL REFERENCES live_sessions(code) ON DELETE CASCADE,
  id       TEXT NOT NULL,
  voter    TEXT NOT NULL,
  text     TEXT NOT NULL,
  status   TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'answered', 'hidden')),
  asked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (code, id)
);

CREATE TABLE IF NOT EXISTS live_question_votes (
  code        TEXT NOT NULL,
  question_id TEXT NOT NULL,
  voter       TEXT NOT NULL,
  PRIMARY KEY (code, question_id, voter),
  FOREIGN KEY (code, question_id) REFERENCES live_questions(code, id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS live_roles (
  code    TEXT NOT NULL,
  poll_id TEXT NOT NULL,
  voter   TEXT NOT NULL,
  role    TEXT NOT NULL CHECK (role IN ('buyer', 'seller')),
  value   DOUBLE PRECISION NOT NULL,
  PRIMARY KEY (code, poll_id, voter),
  FOREIGN KEY (code, poll_id) REFERENCES live_polls(code, poll_id) ON DELETE CASCADE
);
