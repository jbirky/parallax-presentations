-- Invite rewards for the newcomer too (services/invite-rewards.js): someone
-- who signs up through an invite link and joins gets the same days of Pro as
-- the owner. invitee_until: when the newcomer's Pro runs to, or NULL when it
-- wasn't applied. Re-runnable, like every migration here.

ALTER TABLE invite_rewards ADD COLUMN IF NOT EXISTS invitee_until TIMESTAMPTZ;
