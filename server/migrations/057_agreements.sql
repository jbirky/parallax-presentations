-- Which version of each document (the terms of service, the privacy policy)
-- each account agreed to, and when (services/agreements.js). One row per
-- agreement, kept as a record: agreeing to a new version adds a row rather
-- than replacing the old one. version is the date the document took effect
-- (YYYY-MM-DD). Deleting an account deletes its rows. Re-runnable, like
-- every migration here.

CREATE TABLE IF NOT EXISTS agreement_acceptances (
  user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  document     TEXT NOT NULL,
  version      TEXT NOT NULL,
  accepted_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, document, version)
);
