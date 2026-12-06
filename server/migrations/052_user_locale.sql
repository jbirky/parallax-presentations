-- The language an account reads Parallax in (client/src/i18n): a code from
-- server/services/locale.js SUPPORTED, or null when it was never chosen.
-- Emails will be sent in it (phase 2 of the language design doc).

ALTER TABLE users ADD COLUMN IF NOT EXISTS locale text;
