-- The nightly performance run's reports (e2e/perf/nightly.sh on epyc), sent
-- to POST /api/perf/reports and shown on /admin's Performance tab: the latest
-- 60 runs' summaries, and the newest one's dashboard page as report.mjs drew
-- it (it charts the whole history, so older pages are dropped; see
-- server/services/perf-reports.js).

CREATE TABLE IF NOT EXISTS perf_reports (
  id bigserial PRIMARY KEY,
  run_at timestamptz NOT NULL UNIQUE,
  sha text NOT NULL DEFAULT '',
  metrics integer NOT NULL DEFAULT 0,
  failing jsonb NOT NULL DEFAULT '[]',
  html text,
  received_at timestamptz NOT NULL DEFAULT NOW()
);
