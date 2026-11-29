-- News and offers by email, only to people who said yes
-- (services/marketing.js). marketing_opt_in_at: when they said yes, NULL
-- when they haven't or said no since. marketing_changed_at: when it last
-- changed; marketing_synced_at: when Resend's contacts last matched it (a
-- change newer than the sync is waiting to go). Re-runnable, like every
-- migration here.

ALTER TABLE users ADD COLUMN IF NOT EXISTS marketing_opt_in_at TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS marketing_changed_at TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS marketing_synced_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS users_marketing_pending ON users (marketing_changed_at)
  WHERE marketing_changed_at IS NOT NULL;
