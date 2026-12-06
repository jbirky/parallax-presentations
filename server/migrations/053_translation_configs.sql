-- A person's own keys for translation services (the review panel's
-- "Translate with DeepL" and "Translate with Google"), encrypted
-- (utils/crypto.js)
CREATE TABLE IF NOT EXISTS translation_configs (
  user_id               UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  deepl_key             TEXT DEFAULT '',
  google_key            TEXT DEFAULT ''
);
