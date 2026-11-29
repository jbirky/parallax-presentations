-- Invite rewards (services/invite-rewards.js): when someone new to Parallax
-- signs up through a presentation's invite link and joins it, the person who
-- owns it gets a month of Pro. One row per new account, so each newcomer
-- rewards one inviter once. users.plan_expires_at (unused until now) holds
-- when a reward's Pro ends; a paid or admin-given plan leaves it NULL.
-- Re-runnable, like every migration here.

CREATE TABLE IF NOT EXISTS invite_rewards (
  invitee_id      UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  inviter_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  presentation_id UUID REFERENCES presentations(id) ON DELETE SET NULL,
  days            INTEGER NOT NULL,
  -- When the inviter's Pro runs to after this reward, or NULL when it wasn't
  -- applied: they already had a paid or admin-given plan
  granted_until   TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS invite_rewards_inviter ON invite_rewards (inviter_id);
CREATE INDEX IF NOT EXISTS users_plan_expires_at ON users (plan_expires_at) WHERE plan_expires_at IS NOT NULL;
