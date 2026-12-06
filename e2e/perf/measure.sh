#!/bin/sh
# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (c) 2026 Parallax Presentations LLC

# Inside the Playwright image (nightly.sh): installs, builds the editor,
# measures the fixture decks and judges the lot. The repository is /app, and
# /perf keeps what lasts: the history, the dashboard and npm's downloads.
set -u
cd /app
export CI=true ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm_config_cache=/perf/npm-cache

# Installed again only when the lockfile changes
lock=$(sha256sum package-lock.json | cut -d' ' -f1)
if [ "$(cat node_modules/.perf-lock 2>/dev/null)" != "$lock" ]; then
  npm ci --include-workspace-root --workspace=client --workspace=server --workspace=e2e --no-audit --no-fund || exit 3
  echo "$lock" > node_modules/.perf-lock
fi

# The editor as production builds it, for its size
(cd client && VITE_PARALLAX_MODE=cloud npx vite build) > /tmp/build.log 2>&1 || { tail -20 /tmp/build.log; exit 3; }

cd e2e
rm -rf perf/results /perf/last-report.json
npx playwright test -c playwright.perf.config.ts
measured=$?
node perf/report.mjs --bundle ../client/dist --sha "$PERF_SHA" --history /perf/history.jsonl --dashboard /perf/dashboard.html --summary /perf/last-report.json
judged=$?
[ $measured -eq 0 ] && exit $judged
echo "Some measurements did not run (Playwright exit $measured)"
exit 1
