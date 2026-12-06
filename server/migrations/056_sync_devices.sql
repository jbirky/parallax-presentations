-- Desktop apps signed in to keep an offline copy of a person's presentations
-- (the desktop app's Cloud section, services/sync-feed.js). Each signs in
-- with OAuth as an app of its own (server/mcp/oauth.js) and is a row in
-- ai_tokens like any connected app, marked kind = 'device', so account
-- settings list it as a computer, it reaches only /api/sync and not /mcp,
-- and signing it out there (revoked_at) stops its syncing.
ALTER TABLE ai_tokens ADD COLUMN IF NOT EXISTS kind TEXT;
