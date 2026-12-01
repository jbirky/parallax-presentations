-- Better Auth's MCP authorization server (server/auth: the jwt, mcp and
-- cimd plugins), with which AI apps such as claude.ai and ChatGPT sign in
-- to /mcp once Better Auth is the provider. Generated from server/auth's
-- options with Better Auth 1.7.29's getMigrations, then made re-runnable:
-- run.js runs every file each time. Nothing reads these until
-- AUTH_PROVIDER=better-auth.
--
-- auth_jwks: the keys access tokens are signed with. The rest: registered
-- apps (by CIMD document or dynamic registration), their tokens (stored
-- hashed), and each person's consent to each app.

CREATE TABLE IF NOT EXISTS auth_jwks (
  id text not null primary key,
  public_key text not null,
  private_key text not null,
  created_at timestamptz not null,
  expires_at timestamptz,
  alg text,
  crv text
);

CREATE TABLE IF NOT EXISTS auth_oauth_client (
  id text not null primary key,
  client_id text not null unique,
  client_secret text,
  client_discovery_id text,
  disabled boolean,
  skip_consent boolean,
  enable_end_session boolean,
  subject_type text,
  scopes jsonb,
  client_credentials_scopes jsonb,
  user_id text references auth_user (id) on delete cascade,
  created_at timestamptz,
  updated_at timestamptz,
  name text,
  uri text,
  icon text,
  contacts jsonb,
  tos text,
  policy text,
  software_id text,
  software_version text,
  software_statement text,
  redirect_uris jsonb not null,
  post_logout_redirect_uris jsonb,
  backchannel_logout_uri text,
  backchannel_logout_session_required boolean,
  token_endpoint_auth_method text,
  application_type text,
  jwks text,
  jwks_uri text,
  grant_types jsonb,
  response_types jsonb,
  require_pkce boolean,
  dpop_bound_access_tokens boolean,
  reference_id text,
  metadata jsonb
);

CREATE TABLE IF NOT EXISTS auth_oauth_resource (
  id text not null primary key,
  identifier text not null unique,
  name text not null,
  access_token_ttl integer,
  refresh_token_ttl integer,
  signing_algorithm text,
  signing_key_id text,
  allowed_scopes jsonb,
  custom_claims jsonb,
  dpop_bound_access_tokens_required boolean,
  disabled boolean,
  created_at timestamptz,
  updated_at timestamptz,
  policy_version integer,
  metadata jsonb
);

CREATE TABLE IF NOT EXISTS auth_oauth_client_resource (
  id text not null primary key,
  client_id text not null references auth_oauth_client (client_id) on delete cascade,
  resource_id text not null references auth_oauth_resource (identifier) on delete cascade,
  metadata jsonb,
  created_at timestamptz
);

CREATE TABLE IF NOT EXISTS auth_oauth_refresh_token (
  id text not null primary key,
  token text not null unique,
  client_id text not null references auth_oauth_client (client_id) on delete cascade,
  session_id text references auth_session (id) on delete set null,
  user_id text not null references auth_user (id) on delete cascade,
  reference_id text,
  authorization_code_id text,
  resources jsonb,
  requested_user_info_claims jsonb,
  expires_at timestamptz not null,
  created_at timestamptz not null,
  revoked timestamptz,
  rotated_at timestamptz,
  rotation_replay_response text,
  rotation_replay_expires_at timestamptz,
  auth_time timestamptz,
  confirmation jsonb,
  scopes jsonb not null
);

CREATE TABLE IF NOT EXISTS auth_oauth_access_token (
  id text not null primary key,
  token text not null unique,
  client_id text not null references auth_oauth_client (client_id) on delete cascade,
  session_id text references auth_session (id) on delete set null,
  user_id text references auth_user (id) on delete cascade,
  reference_id text,
  authorization_code_id text,
  resources jsonb,
  requested_user_info_claims jsonb,
  refresh_id text references auth_oauth_refresh_token (id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null,
  revoked timestamptz,
  confirmation jsonb,
  scopes jsonb not null
);

CREATE TABLE IF NOT EXISTS auth_oauth_consent (
  id text not null primary key,
  client_id text not null references auth_oauth_client (client_id) on delete cascade,
  user_id text references auth_user (id) on delete cascade,
  reference_id text,
  resources jsonb,
  requested_user_info_claims jsonb,
  scopes jsonb not null,
  created_at timestamptz not null,
  updated_at timestamptz not null
);

CREATE TABLE IF NOT EXISTS auth_oauth_client_assertion (
  id text not null primary key,
  expires_at timestamptz not null
);

CREATE INDEX IF NOT EXISTS auth_oauth_client_user_id_idx ON auth_oauth_client (user_id);

CREATE INDEX IF NOT EXISTS auth_oauth_client_resource_client_id_idx ON auth_oauth_client_resource (client_id);

CREATE INDEX IF NOT EXISTS auth_oauth_client_resource_resource_id_idx ON auth_oauth_client_resource (resource_id);

CREATE INDEX IF NOT EXISTS auth_oauth_refresh_token_client_id_idx ON auth_oauth_refresh_token (client_id);

CREATE INDEX IF NOT EXISTS auth_oauth_refresh_token_session_id_idx ON auth_oauth_refresh_token (session_id);

CREATE INDEX IF NOT EXISTS auth_oauth_refresh_token_user_id_idx ON auth_oauth_refresh_token (user_id);

CREATE INDEX IF NOT EXISTS auth_oauth_refresh_token_authorization_code_id_idx ON auth_oauth_refresh_token (authorization_code_id);

CREATE INDEX IF NOT EXISTS auth_oauth_access_token_client_id_idx ON auth_oauth_access_token (client_id);

CREATE INDEX IF NOT EXISTS auth_oauth_access_token_session_id_idx ON auth_oauth_access_token (session_id);

CREATE INDEX IF NOT EXISTS auth_oauth_access_token_user_id_idx ON auth_oauth_access_token (user_id);

CREATE INDEX IF NOT EXISTS auth_oauth_access_token_authorization_code_id_idx ON auth_oauth_access_token (authorization_code_id);

CREATE INDEX IF NOT EXISTS auth_oauth_access_token_refresh_id_idx ON auth_oauth_access_token (refresh_id);

CREATE INDEX IF NOT EXISTS auth_oauth_consent_client_id_idx ON auth_oauth_consent (client_id);

CREATE INDEX IF NOT EXISTS auth_oauth_consent_user_id_idx ON auth_oauth_consent (user_id);

CREATE UNIQUE INDEX IF NOT EXISTS auth_oauth_client_resource_client_id_resource_id_uidx ON auth_oauth_client_resource (client_id, resource_id);
