-- More email addresses on an account, each verified with a code sent to it
-- (services/user-emails.js), above all a school address added after
-- sign-up for the education price (services/education.js). With Clerk,
-- Clerk kept these; with Better Auth, Parallax does.

CREATE TABLE IF NOT EXISTS user_emails (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  email            TEXT NOT NULL,
  verified_at      TIMESTAMPTZ,
  -- The code last sent, hashed; cleared once verified
  code_hash        TEXT,
  code_expires_at  TIMESTAMPTZ,
  code_sent_at     TIMESTAMPTZ,
  attempts         INTEGER NOT NULL DEFAULT 0,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- One row per address per account
CREATE UNIQUE INDEX IF NOT EXISTS user_emails_user_email ON user_emails (user_id, lower(email));
-- A verified address belongs to one account; an unverified one claims
-- nothing, so no one can hold an address they don't receive mail at
CREATE UNIQUE INDEX IF NOT EXISTS user_emails_verified_email ON user_emails (lower(email)) WHERE verified_at IS NOT NULL;
