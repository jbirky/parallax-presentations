-- Checkpoints: versions of a presentation saved for you as you edit, so you
-- can go back to how it was a while ago without having saved a version.
-- kind is NULL for versions someone saved (by hand, or before an AI's or a
-- device's edits), 'autosave' for a checkpoint, 'restore' for the version
-- saved just before a restore.
ALTER TABLE snapshots ADD COLUMN IF NOT EXISTS kind TEXT;
CREATE INDEX IF NOT EXISTS snapshots_checkpoints ON snapshots (presentation_id, created_at) WHERE kind IS NOT NULL;

-- Any change to a presentation's slides, however it's saved (the editor's
-- autosave, co-editing, an AI, the desktop app), first keeps the presentation
-- as it was, unless a checkpoint, or the version saved before an AI's or the
-- desktop app's edits, was kept in the last 10 minutes. A deck keeps
-- its latest 30. Present-mode ink and practice runs aren't part of a version.
CREATE OR REPLACE FUNCTION presentations_checkpoint() RETURNS trigger AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM snapshots
     WHERE presentation_id = OLD.id AND created_at > NOW() - INTERVAL '10 minutes'
       AND (kind IS NOT NULL OR ai_link_id IS NOT NULL OR ai_token_id IS NOT NULL)
  ) THEN
    INSERT INTO snapshots (presentation_id, data, label, created_at, kind)
    VALUES (OLD.id, OLD.data - '{annotationSets,practiceRuns,version}'::text[], 'Checkpoint', NOW(), 'autosave');
    DELETE FROM snapshots WHERE id IN (
      SELECT id FROM snapshots WHERE presentation_id = OLD.id AND kind IS NOT NULL
       ORDER BY created_at DESC OFFSET 30);
  END IF;
  RETURN NULL;
END
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS presentations_checkpoint ON presentations;
CREATE TRIGGER presentations_checkpoint
  AFTER UPDATE OF data ON presentations
  FOR EACH ROW
  WHEN (NEW.is_template IS NOT TRUE
    AND (OLD.data - '{id,createdAt,updatedAt,expiresAt,version,annotationSets,practiceRuns}'::text[])
        IS DISTINCT FROM (NEW.data - '{id,createdAt,updatedAt,expiresAt,version,annotationSets,practiceRuns}'::text[]))
  EXECUTE FUNCTION presentations_checkpoint();
