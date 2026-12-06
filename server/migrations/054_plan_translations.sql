-- How many languages each presentation on a plan can be translated into
-- (services/translation-limit.js); NULL for no limit. Free and guest start
-- at one, set only when the column is added, so a re-run keeps what an
-- admin has set since.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'plans' AND column_name = 'max_translations') THEN
    ALTER TABLE plans ADD COLUMN max_translations INTEGER;
    UPDATE plans SET max_translations = 1 WHERE id IN ('free', 'guest');
  END IF;
END $$;
