#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (c) 2026 Parallax Presentations LLC
"""Checks the server Parallax runs on, from the server itself, every few
minutes: disk, memory and swap, CPU (load, and steal: a burstable cloud
server out of CPU credits shows it), the app container (running, restarted,
killed for memory), the tunnel, and the app's own numbers from
GET /api/health (error rate, latency, event-loop delay, database).
Alerts through alert.py when something crosses a line, again if it lasts,
and once when it clears. Standard library only.

  */5 * * * * python3 ~/parallax/monitor/prod-check.py --env ~/.config/parallax/monitor.env >> ~/parallax/monitor/check.log 2>&1

--print  shows the readings and what would alert, without alerting.
Settings (environment or --env file), with their defaults:
  HEALTH_URL=http://127.0.0.1:3002/api/health   CONTAINER=parallax-presentations-parallax-stable-1
  TUNNEL_UNIT=cloudflared   DISK_PCT=85   MEM_AVAIL_PCT=10   SWAP_PCT=50   LOAD_PER_CPU=2
  STEAL_PCT=20   ERR_RATE=0.05   ERR_MIN=10   P95_MS=2500   LOOP_P99_MS=500   CONTAINER_MEM_PCT=85
"""

import argparse
import json
import os
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import alert  # noqa: E402

DEFAULTS = {
    'HEALTH_URL': 'http://127.0.0.1:3002/api/health',
    'CONTAINER': 'parallax-presentations-parallax-stable-1',
    'TUNNEL_UNIT': 'cloudflared',
    'DISK_PCT': '85', 'MEM_AVAIL_PCT': '10', 'SWAP_PCT': '50', 'LOAD_PER_CPU': '2', 'STEAL_PCT': '20',
    'ERR_RATE': '0.05', 'ERR_MIN': '10', 'P95_MS': '2500', 'LOOP_P99_MS': '500', 'CONTAINER_MEM_PCT': '85',
    'STATE_DIR': os.path.expanduser('~/.local/state/parallax-monitor'),
}


def cfg(k):
    return os.environ.get(k, DEFAULTS[k])


def num(k):
    return float(cfg(k))


def meminfo():
    out = {}
    with open('/proc/meminfo') as f:
        for line in f:
            k, v = line.split(':', 1)
            out[k] = int(v.split()[0]) * 1024
    return out


def cpu_times():
    with open('/proc/stat') as f:
        parts = f.readline().split()[1:]
    vals = [int(x) for x in parts]
    # user nice system idle iowait irq softirq steal
    return {'total': sum(vals[:8]), 'steal': vals[7] if len(vals) > 7 else 0}


def check_host(state, problems, readings):
    for mount in ['/']:
        du = shutil.disk_usage(mount)
        pct = 100 * du.used / du.total
        readings[f'disk {mount}'] = f'{pct:.0f}% of {du.total / 1e9:.0f} GB'
        if pct >= num('DISK_PCT'):
            problems[f'disk{mount}'] = f'disk {mount} is {pct:.0f}% full ({du.free / 1e9:.1f} GB free)'

    m = meminfo()
    avail = 100 * m['MemAvailable'] / m['MemTotal']
    readings['memory available'] = f'{avail:.0f}% ({m["MemAvailable"] / 1e9:.1f} of {m["MemTotal"] / 1e9:.1f} GB)'
    if avail < num('MEM_AVAIL_PCT'):
        problems['memory'] = f'only {avail:.0f}% of memory available ({m["MemAvailable"] / 1e6:.0f} MB)'
    if m.get('SwapTotal'):
        swap = 100 * (m['SwapTotal'] - m['SwapFree']) / m['SwapTotal']
        readings['swap used'] = f'{swap:.0f}%'
        if swap >= num('SWAP_PCT'):
            problems['swap'] = f'{swap:.0f}% of swap in use'

    ncpu = os.cpu_count() or 1
    load5 = os.getloadavg()[1]
    readings['load (5 min)'] = f'{load5:.2f} on {ncpu} CPUs'
    if load5 >= num('LOAD_PER_CPU') * ncpu:
        problems['load'] = f'load {load5:.1f} on {ncpu} CPUs (5-minute average)'

    now = cpu_times()
    prev = state.get('cpu')
    state['cpu'] = now
    if prev and now['total'] > prev['total']:
        steal = 100 * (now['steal'] - prev['steal']) / (now['total'] - prev['total'])
        readings['CPU steal since last run'] = f'{steal:.1f}%'
        if steal >= num('STEAL_PCT'):
            problems['steal'] = f'CPU steal {steal:.0f}% since the last check: out of burst credits, so throttled'


def check_container(state, problems, readings):
    name = cfg('CONTAINER')
    try:
        out = subprocess.run(['docker', 'inspect', '-f', '{{json .State}}|{{.RestartCount}}', name],
                             capture_output=True, text=True, timeout=20)
    except (OSError, subprocess.TimeoutExpired) as e:
        problems['docker'] = f'docker inspect failed: {e}'
        return
    if out.returncode != 0:
        problems['container'] = f'container {name} not found'
        return
    st_json, restarts = out.stdout.strip().rsplit('|', 1)
    st = json.loads(st_json)
    restarts = int(restarts)
    readings['container'] = f'{st.get("Status")}, started {st.get("StartedAt", "")[:19]}, {restarts} restarts'
    if not st.get('Running'):
        problems['container'] = f'container {name} is {st.get("Status")} (exit {st.get("ExitCode")})'
    # A restart or a new start time since the last run: it crashed or was
    # killed (a deploy restarts it too, and says so in the alert)
    prev = state.get('container')
    state['container'] = {'started': st.get('StartedAt'), 'restarts': restarts}
    if prev and prev.get('started') != st.get('StartedAt'):
        why = 'killed for using too much memory' if st.get('OOMKilled') else 'restarted (a crash, or a deploy)'
        problems['container-restart'] = f'the app container was {why} at {st.get("StartedAt", "")[:19]}Z'


def check_tunnel(problems, readings):
    unit = cfg('TUNNEL_UNIT')
    if not unit or not shutil.which('systemctl'):
        return
    out = subprocess.run(['systemctl', 'is-active', unit], capture_output=True, text=True)
    readings['tunnel'] = out.stdout.strip()
    if out.stdout.strip() != 'active':
        problems['tunnel'] = f'{unit} is {out.stdout.strip() or "not running"}: the site is unreachable'


def check_app(problems, readings):
    try:
        req = urllib.request.Request(cfg('HEALTH_URL'), headers={'User-Agent': 'parallax-prod-check'})
        try:
            with urllib.request.urlopen(req, timeout=15) as r:
                status, body = r.status, r.read()
        except urllib.error.HTTPError as e:
            status, body = e.code, e.read()
        h = json.loads(body)
    except Exception as e:
        problems['app'] = f'the app doesn\'t answer on this server: {type(e).__name__}: {e}'
        return
    if h.get('db') == 'error':
        err = (h.get('dbLastError') or {}).get('error', '')
        problems['db'] = f'the database is failing: {err}'
    elif status != 200:
        problems['app'] = f'/api/health answered {status}'
    w = (h.get('requests') or {}).get('last5m') or {}
    if w:
        readings['requests (5 min)'] = (f'{w["requests"]}, {w["s5xx"]} errors ({100 * w["errorRate"]:.1f}%), '
                                        f'{w["s429"]} rate-limited, p95 {w["p95Ms"]} ms')
        if w['s5xx'] >= num('ERR_MIN') and w['errorRate'] >= num('ERR_RATE'):
            problems['errors'] = f'{w["s5xx"]} server errors in 5 min ({100 * w["errorRate"]:.0f}% of {w["requests"]} requests)'
        p95 = w.get('p95Ms')
        if p95 is not None and w['requests'] >= 30 and p95 >= num('P95_MS'):
            problems['latency'] = f'slow: 95th-percentile response {"over 10000" if p95 > 10000 else p95} ms, over the last 5 min'
    loop = h.get('eventLoopMs') or {}
    if loop:
        readings['event loop (ms)'] = f'p99 {loop.get("p99", 0):.0f}, max {loop.get("max", 0):.0f}'
        if loop.get('p99', 0) >= num('LOOP_P99_MS'):
            problems['event-loop'] = f'the server is blocked: event-loop delay p99 {loop["p99"]:.0f} ms'
    c = h.get('container') or {}
    if c.get('memoryBytes') and c.get('memoryLimitBytes'):
        pct = 100 * c['memoryBytes'] / c['memoryLimitBytes']
        readings['container memory'] = f'{pct:.0f}% of {c["memoryLimitBytes"] / 1e9:.1f} GB'
        if pct >= num('CONTAINER_MEM_PCT'):
            problems['container-memory'] = f'the app uses {pct:.0f}% of its memory limit: near a restart'
    for k in ('collab', 'liveSessions', 'queues'):
        if h.get(k):
            readings[k] = json.dumps(h[k])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--env')
    ap.add_argument('--print', action='store_true', help="show readings; don't alert")
    args = ap.parse_args()
    alert.load_env(args.env)
    sd = cfg('STATE_DIR')
    os.makedirs(sd, exist_ok=True)
    sfile = os.path.join(sd, 'readings.json')
    try:
        with open(sfile) as f:
            state = json.load(f)
    except (OSError, ValueError):
        state = {}

    problems, readings = {}, {}
    check_host(state, problems, readings)
    check_container(state, problems, readings)
    check_tunnel(problems, readings)
    check_app(problems, readings)

    with open(sfile, 'w') as f:
        json.dump(state, f)

    stamp = time.strftime('%Y-%m-%d %H:%M:%S')
    if args.print:
        for k, v in readings.items():
            print(f'{k:28} {v}')
        print('\nwould alert:' if problems else '\nnothing to alert on')
        for p in problems.values():
            print('  ' + p)
        return 0
    print(stamp, 'OK' if not problems else 'PROBLEMS: ' + '; '.join(problems.values()))
    alert.notify_changes(os.environ.get('SERVER_NAME', 'Parallax server'), problems, os.path.join(sd, 'alerts.json'))
    return 0


if __name__ == '__main__':
    sys.exit(main())
