-- Better Auth's tables (server/auth), for signing in without Clerk.
-- Generated from server/auth's options with Better Auth 1.7.29's
-- getMigrations, then made re-runnable: run.js runs every file each time.
-- Prefixed auth_ so they aren't confused with Parallax's own users table.
-- Nothing reads them until AUTH_PROVIDER=better-auth.

CREATE TABLE IF NOT EXISTS auth_user (
  id              TEXT PRIMARY KEY,
  name            TEXT NOT NULL,
  email           TEXT NOT NULL UNIQUE,
  email_verified  BOOLEAN NOT NULL,
  image           TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS auth_session (
  id          TEXT PRIMARY KEY,
  expires_at  TIMESTAMPTZ NOT NULL,
  token       TEXT NOT NULL UNIQUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMPTZ NOT NULL,
  ip_address  TEXT,
  user_agent  TEXT,
  user_id     TEXT NOT NULL REFERENCES auth_user (id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS auth_session_user_id_idx ON auth_session (user_id);

-- One row per Google or GitHub sign-in linked to a user: account_id is the
-- provider's own user id (Google's sub, GitHub's numeric id)
CREATE TABLE IF NOT EXISTS auth_account (
  id                        TEXT PRIMARY KEY,
  account_id                TEXT NOT NULL,
  provider_id               TEXT NOT NULL,
  user_id                   TEXT NOT NULL REFERENCES auth_user (id) ON DELETE CASCADE,
  access_token              TEXT,
  refresh_token             TEXT,
  id_token                  TEXT,
  access_token_expires_at   TIMESTAMPTZ,
  refresh_token_expires_at  TIMESTAMPTZ,
  scope                     TEXT,
  password                  TEXT,
  created_at                TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at                TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS auth_account_user_id_idx ON auth_account (user_id);
-- A provider's account belongs to one user: a returning sign-in is matched on
-- exactly this pair, and the Clerk seed (phase 5) relies on it
CREATE UNIQUE INDEX IF NOT EXISTS auth_account_provider_account ON auth_account (provider_id, account_id);

CREATE TABLE IF NOT EXISTS auth_verification (
  id          TEXT PRIMARY KEY,
  identifier  TEXT NOT NULL,
  value       TEXT NOT NULL,
  expires_at  TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS auth_verification_identifier_idx ON auth_verification (identifier);

-- Better Auth's rate limits on /api/auth/*, kept across restarts
CREATE TABLE IF NOT EXISTS auth_rate_limit (
  id            TEXT PRIMARY KEY,
  key           TEXT NOT NULL UNIQUE,
  count         INTEGER NOT NULL,
  last_request  BIGINT NOT NULL
);

-- The Clerk user id of an account moved to Better Auth, for rollback and
-- audit; auth_id then holds the auth_user id
ALTER TABLE users ADD COLUMN IF NOT EXISTS clerk_id TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS users_clerk_id ON users (clerk_id) WHERE clerk_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS users_auth_provider ON users (auth_provider);
