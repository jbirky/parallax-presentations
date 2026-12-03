#!/bin/sh
# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (c) 2026 Jessica Birky

# The nightly performance run (cross-platform testing, phase 4), on a machine
# kept for timing: epyc, as GitHub's shared runners are too noisy. Measures the
# latest dev in a clone of its own, in the pinned Playwright image on four CPUs.
#
#   PERF_HOME    the clone, history, dashboard and log (~/parallax-perf)
#   PERF_BRANCH  what to measure (dev)
#   PERF_CPUS    the CPUs it's pinned to (60-63)
#
# A failure is pushed through ntfy if $PERF_HOME/ntfy.env sets NTFY_URL, and
# NTFY_TOKEN for a protected topic (scripts/monitor/alert.py).
#
# crontab, after the 03:15 backup:
#   30 4 * * * sh $HOME/parallax-perf/repo/e2e/perf/nightly.sh >> $HOME/parallax-perf/nightly.log 2>&1

alert() {
  echo "FAILED: $1"
  python3 - "$repo/scripts/monitor" "$home/ntfy.env" "$1" <<'EOF'
import sys
sys.path.insert(0, sys.argv[1])
import alert
alert.load_env(sys.argv[2])
alert.send('Parallax nightly performance failed', sys.argv[3], tags=['warning'])
EOF
}

# In a function, so the whole script is read before the clone it's in changes
main() {
  set -u
  home=${PERF_HOME:-$HOME/parallax-perf}
  repo=$home/repo
  branch=${PERF_BRANCH:-dev}
  # Keep in step with @playwright/test in e2e/package.json
  image=mcr.microsoft.com/playwright:v1.63.0-noble
  echo "== $(date -Is) $branch"
  mkdir -p "$home"
  [ -d "$repo/.git" ] || git clone -q https://github.com/jbirky/parallax-presentations.git "$repo" || { alert 'The clone failed'; exit 1; }
  git -C "$repo" fetch -q origin "$branch" && git -C "$repo" reset -q --hard "origin/$branch" || { alert "Fetching $branch failed"; exit 1; }
  sha=$(git -C "$repo" rev-parse --short HEAD)

  docker rm -f -v parallax-perf >/dev/null 2>&1
  docker run --rm --name parallax-perf --cpuset-cpus="${PERF_CPUS:-60-63}" --memory=12g --ipc=host \
    --user "$(id -u):$(id -g)" -e HOME=/tmp -e PERF_SHA="$sha" -v "$repo":/app -v "$home":/perf -w /app \
    "$image" timeout 3600 sh e2e/perf/measure.sh > "$home/last-run.log" 2>&1
  status=$?
  cat "$home/last-run.log"
  echo "== $(date -Is) $sha, exit $status"
  # The report's lines, or else the end of what stopped it
  [ $status -eq 0 ] || alert "At $sha (log: $home/last-run.log)
$(sed -n '/ metrics, [0-9]* failing/,$p' "$home/last-run.log" | head -12 | grep . || tail -5 "$home/last-run.log")"
  exit $status
}

main
