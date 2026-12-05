#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (c) 2026 Parallax Presentations LLC
"""Checks Parallax from outside, as a visitor and an AI app would reach it:
the site, its health (up, database answering) and the MCP endpoint. A check
that fails is tried again after 20 s before it counts.

Runs from GitHub Actions (.github/workflows/uptime.yml) every 5 minutes, and
can run from any other machine's cron too:

  */5 * * * * python3 uptime-check.py --env ~/.config/parallax/monitor.env --state ~/.local/state/parallax-uptime.json

SITE        the site to check (https://parallax-presentations.com)
MCP_TOKEN   optional AI access token: also sign in to /mcp and start a session
            (a database query each time, so Neon can't go idle between checks)
Alert settings: see alert.py. Exits 1 when the site is down.
"""

import argparse
import json
import os
import sys
import time
import urllib.error
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import alert  # noqa: E402

UA = 'parallax-uptime-check'
SLOW_S = 10


def fetch(url, method='GET', body=None, headers=None, timeout=20):
    h = {'User-Agent': UA, **(headers or {})}
    req = urllib.request.Request(url, data=body, headers=h, method=method)
    t0 = time.monotonic()
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, dict(r.headers), r.read(200000).decode('utf-8', 'replace'), time.monotonic() - t0
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read(20000).decode('utf-8', 'replace'), time.monotonic() - t0


def check_site(site):
    status, _, body, t = fetch(site + '/')
    if status != 200 or 'Parallax' not in body:
        return f'site: {site}/ answered {status}'
    if t > SLOW_S:
        return f'site: {site}/ took {t:.0f} s'


def check_health(site):
    status, _, body, t = fetch(site + '/api/health')
    try:
        data = json.loads(body)
    except ValueError:
        data = {}
    if status == 200 and data.get('ok') is True:
        return None if t <= SLOW_S else f'health: took {t:.0f} s'
    if data.get('db') == 'error':
        return 'health: the database is failing (/api/health)'
    return f'health: /api/health answered {status}'


def check_mcp(site):
    # Signed out, it asks an AI app to sign in: proof the route is there
    status, headers, _, t = fetch(site + '/mcp', method='POST', body=b'{}', headers={'Content-Type': 'application/json'})
    www = {k.lower(): v for k, v in headers.items()}.get('www-authenticate', '')
    if status != 401 or 'resource_metadata' not in www:
        return f'mcp: /mcp answered {status} to a signed-out request'
    if t > SLOW_S:
        return f'mcp: took {t:.0f} s'


def check_mcp_signed_in(site, token):
    init = {'jsonrpc': '2.0', 'id': 1, 'method': 'initialize', 'params': {
        'protocolVersion': '2025-06-18', 'capabilities': {}, 'clientInfo': {'name': UA, 'version': '1'}}}
    status, _, body, _ = fetch(site + '/mcp', method='POST', body=json.dumps(init).encode(), headers={
        'Content-Type': 'application/json', 'Accept': 'application/json, text/event-stream',
        'Authorization': 'Bearer ' + token})
    if status != 200 or 'serverInfo' not in body:
        return f'mcp: signed-in initialize answered {status}'


def run_checks(site, token):
    checks = [('site', check_site), ('health', check_health), ('mcp', check_mcp)]
    if token:
        checks.append(('mcp-signed-in', lambda s: check_mcp_signed_in(s, token)))
    problems = {}
    for key, fn in checks:
        for attempt in range(2):
            try:
                err = fn(site)
            except Exception as e:  # timeouts, DNS, TLS, refused
                err = f'{key}: {type(e).__name__}: {e}'
            if not err:
                break
            if attempt == 0:
                time.sleep(20)
        if err:
            problems[key] = err
    return problems


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--env', help='KEY=value settings file')
    ap.add_argument('--state', help='where to remember problems between runs (alerts only on changes)')
    args = ap.parse_args()
    alert.load_env(args.env)
    site = os.environ.get('SITE', 'https://parallax-presentations.com').rstrip('/')
    problems = run_checks(site, os.environ.get('MCP_TOKEN'))
    for p in problems.values():
        print('DOWN', p)
    if not problems:
        print('OK', site)
    if args.state:
        alert.notify_changes(site.split('//')[-1], problems, args.state)
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main())
