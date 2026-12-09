#!/bin/sh
# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (c) 2026 Parallax Presentations LLC
#
# Load-tests Parallax as one 2-vCPU, 8 GB cloud server would run it: the dev
# image, pinned to two hyperthreads of one core (as a cloud vCPU pair) with
# prod's 6 GB container limit, on a throwaway SSL Postgres in its own
# container (as Neon is off the server). Nothing here touches dev or prod.
#
#   scripts/loadtest/run.sh up            start the database and server, and fill them
#   scripts/loadtest/run.sh <scenario>    landing | share | live | editors | mcp | mixed (SCALE=2 doubles it)
#   scripts/loadtest/run.sh down          remove all of it
#
# Each run writes k6's summary and the server's CPU and memory every 5 s to
# $OUT (default ./loadtest-results).
set -eu
HERE=$(cd "$(dirname "$0")" && pwd)
OUT=${OUT:-$PWD/loadtest-results}
IMAGE=${IMAGE:-parallax-presentations-parallax-dev}
CPUS=${CPUS:-60,124}
NET=parallax-load
DB='postgres://postgres:load@parallax-load-pg:5432/parallax?sslmode=no-verify'
mkdir -p "$OUT"

case "${1:-}" in
up)
  mkdir -p "$OUT/certs"
  [ -f "$OUT/certs/server.key" ] || openssl req -new -x509 -nodes -days 7 -subj /CN=pg -keyout "$OUT/certs/server.key" -out "$OUT/certs/server.crt" 2>/dev/null
  chmod 644 "$OUT/certs/server.key"
  docker network create $NET >/dev/null 2>&1 || true
  docker run -d --name parallax-load-pg --network $NET --cpus=4 -e POSTGRES_PASSWORD=load -e POSTGRES_DB=parallax \
    -v "$OUT/certs":/certs:ro --entrypoint sh postgres:17-alpine -c \
    'cp /certs/server.* /tmp/ && chown postgres /tmp/server.* && chmod 600 /tmp/server.key && exec docker-entrypoint.sh postgres -c ssl=on -c ssl_cert_file=/tmp/server.crt -c ssl_key_file=/tmp/server.key -c max_connections=200' >/dev/null
  sleep 5
  docker run --rm --network $NET -e DATABASE_URL="$DB" --entrypoint node "$IMAGE" server/migrations/run.js | tail -1
  docker run -d --name parallax-load-app --network $NET -p 127.0.0.1:3010:3002 --cpuset-cpus="$CPUS" --memory=6g --memory-swap=6g \
    -v "$HERE":/load:ro -e PARALLAX_MODE=cloud -e PARALLAX_DB=postgres -e DATABASE_URL="$DB" -e NODE_ENV=production \
    -e PARALLAX_PUBLIC_URL=http://127.0.0.1:3010 -e CLERK_PUBLISHABLE_KEY=pk_test_Y2xlcmsubG9hZC50ZXN0JA -e CLERK_SECRET_KEY=sk_test_load \
    -e PARALLAX_LIVE_DATASETS=off -e PARALLAX_ENCRYPTION_KEY="$(openssl rand -hex 32)" "$IMAGE" node /load/serve.js >/dev/null
  for i in $(seq 1 30); do curl -sf -o /dev/null http://127.0.0.1:3010/api/health && break; sleep 1; done
  BASE=http://127.0.0.1:3010 node "$HERE/setup.js" > "$OUT/config.json"
  echo "up: config in $OUT/config.json"
  ;;
down)
  docker rm -f -v parallax-load-app parallax-load-pg >/dev/null 2>&1 || true
  docker network rm $NET >/dev/null 2>&1 || true
  echo down
  ;;
landing|share|live|editors|mcp|mixed)
  SC=$1; STAMP=$(date +%H%M%S)
  ( while :; do
      docker stats --no-stream --format "$(date +%T),{{.CPUPerc}},{{.MemUsage}},{{.PIDs}}" parallax-load-app 2>/dev/null || break
      curl -s -m 5 http://127.0.0.1:3010/api/health | python3 -c 'import json,sys; d=json.load(sys.stdin); w=d["requests"]["last1m"]; print("  health", w["requests"], "req/min", w["s5xx"], "5xx", "p95", w["p95Ms"], "loop p99", round(d["eventLoopMs"]["p99"]), "rss MB", d["memory"]["rssBytes"]>>20)' 2>/dev/null || echo "  health: no answer"
      sleep 5
    done ) > "$OUT/$SC-$STAMP-stats.csv" &
  SAMPLER=$!
  docker run --rm --user "$(id -u):$(id -g)" --network $NET --ulimit nofile=65536:65536 -v "$HERE":/load:ro -v "$OUT":/out \
    -e SCENARIO="$SC" -e SCALE="${SCALE:-1}" -e CONFIG=/out/config.json grafana/k6:0.57.0 run --quiet \
    --summary-export "/out/$SC-$STAMP-summary.json" /load/k6.js 2>&1 | tee "$OUT/$SC-$STAMP-k6.txt" | tail -60 || true
  kill $SAMPLER 2>/dev/null || true
  echo "stats: $OUT/$SC-$STAMP-stats.csv"
  ;;
*) sed -n '4,15p' "$0"; exit 1 ;;
esac
