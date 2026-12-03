#!/bin/sh
# A throwaway Postgres for the specs against the real server, with the
# migrations run: the server always connects with SSL, so it has a
# self-signed certificate. From the repository root:
#
#   sh e2e/support/postgres.sh
#   export TEST_DATABASE_URL=postgres://postgres:test@127.0.0.1:55439/parallax_e2e
#
# and when done: docker rm -f -v parallax-e2e-pg
set -e
URL='postgres://postgres:test@127.0.0.1:55439/parallax_e2e?sslmode=no-verify'
docker run -d --name parallax-e2e-pg -e POSTGRES_PASSWORD=test -e POSTGRES_DB=parallax_e2e -p 127.0.0.1:55439:5432 --entrypoint sh postgres:16-alpine -c '
  apk add --no-cache openssl >/dev/null &&
  openssl req -new -x509 -nodes -days 365 -subj /CN=localhost -keyout /tmp/server.key -out /tmp/server.crt 2>/dev/null &&
  chown postgres /tmp/server.key /tmp/server.crt && chmod 600 /tmp/server.key &&
  exec docker-entrypoint.sh postgres -c ssl=on -c ssl_cert_file=/tmp/server.crt -c ssl_key_file=/tmp/server.key'
# Over TCP: while it sets the database up, it answers only on its socket
for i in $(seq 1 60); do
  docker exec parallax-e2e-pg pg_isready -q -h 127.0.0.1 -U postgres -d parallax_e2e && break
  sleep 1
done
DATABASE_URL="$URL" node server/migrations/run.js
