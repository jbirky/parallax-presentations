-- Word clouds and past results (services/live-sessions.js): a session keeps a
-- hash of its review page's secret; each poll, the presenter's say on typed
-- words ({ "word": "approved" | "hidden" }) and when it was first asked, which
-- orders results.
ALTER TABLE live_sessions ADD COLUMN IF NOT EXISTS moderator_hash TEXT;
ALTER TABLE live_polls ADD COLUMN IF NOT EXISTS review JSONB NOT NULL DEFAULT '{}';
ALTER TABLE live_polls ADD COLUMN IF NOT EXISTS opened_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
