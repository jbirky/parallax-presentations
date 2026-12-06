-- How many people besides its owner can edit each presentation on a plan
-- (services/collaboration.js's acceptInvite); NULL for no limit. Free and
-- guest start at one, set only when the column is added, so a re-run keeps
-- what an admin has set since.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'plans' AND column_name = 'max_collaborators') THEN
    ALTER TABLE plans ADD COLUMN max_collaborators INTEGER;
    UPDATE plans SET max_collaborators = 1 WHERE id IN ('free', 'guest');
  END IF;
END $$;
