-- Plans an admin gives for a set time, from /admin › Plans › Promotions
-- (services/promotions.js): users.plan and users.plan_expires_at hold the
-- plan and its end, as for invite rewards (038); this keeps who gave it, why
-- and when, and whether it was ended early.
-- Re-runnable, like every migration here.

CREATE TABLE IF NOT EXISTS plan_grants (
  id          BIGSERIAL PRIMARY KEY,
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan        TEXT NOT NULL,
  until       TIMESTAMPTZ NOT NULL,
  note        TEXT NOT NULL DEFAULT '',
  granted_by  UUID REFERENCES users(id) ON DELETE SET NULL,
  ended_at    TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS plan_grants_user ON plan_grants (user_id, created_at DESC);
