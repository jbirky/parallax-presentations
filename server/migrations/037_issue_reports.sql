-- Problems people report from the app: Help › Report a problem, the account
-- menu, the keyboard-shortcuts sheet, or the screen a crash shows
-- (services/issue-reports.js). Only admins read them, in /admin › Reports.
-- A signed-in account's reports go with the account; a guest's or a
-- signed-out visitor's keep only the email they chose to leave.
-- Re-runnable, like every migration here.

CREATE TABLE IF NOT EXISTS issue_reports (
  id          BIGSERIAL PRIMARY KEY,
  user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
  -- 'account', 'guest' or 'anonymous': who sent it
  sender      TEXT NOT NULL DEFAULT 'account',
  email       TEXT,
  category    TEXT NOT NULL,
  title       TEXT NOT NULL,
  body        TEXT NOT NULL DEFAULT '',
  expected    TEXT,
  -- Where it happened: page path, presentation id, browser, viewport, mode
  context     JSONB NOT NULL DEFAULT '{}',
  -- A crash's error message and stacks, when the report came from one
  error       JSONB,
  status      TEXT NOT NULL DEFAULT 'new',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_issue_reports_status ON issue_reports (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_issue_reports_user ON issue_reports (user_id);
