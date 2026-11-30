-- Answers to number polls (services/live-sessions.js): a vote on a number poll
-- keeps its number here, as JSON so later kinds of answer fit; a vote on
-- options keeps them in choices, as before.
ALTER TABLE live_votes ADD COLUMN IF NOT EXISTS answer JSONB;
