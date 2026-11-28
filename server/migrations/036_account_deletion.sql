-- Deleting an account (services/account-deletion.js). Asking schedules the
-- deletion 30 days ahead, the grace period the privacy policy promises;
-- signing in and choosing to keep the account clears it. A sweeper deletes
-- accounts whose date has passed.
ALTER TABLE users ADD COLUMN IF NOT EXISTS deletion_scheduled_at TIMESTAMPTZ;
-- Whether asking set the person's subscription to end at its period's end,
-- so keeping the account can resume it (and not one they'd canceled before)
ALTER TABLE users ADD COLUMN IF NOT EXISTS deletion_paused_subscription BOOLEAN NOT NULL DEFAULT FALSE;
CREATE INDEX IF NOT EXISTS idx_users_deletion ON users(deletion_scheduled_at) WHERE deletion_scheduled_at IS NOT NULL;

-- A community plugin outlives the account that first submitted it
ALTER TABLE plugins DROP CONSTRAINT IF EXISTS plugins_author_id_fkey;
ALTER TABLE plugins ADD CONSTRAINT plugins_author_id_fkey FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL;
