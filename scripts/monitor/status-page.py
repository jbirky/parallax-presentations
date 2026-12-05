#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (c) 2026 Parallax Presentations LLC
"""Builds Parallax's public status page: each part's state now, its uptime
by day for 90 days, and the incidents posted as GitHub issues. Runs every
5 minutes from the status repo's workflow (jbirky/parallax-status), which
publishes the page on GitHub Pages, off Parallax's own server.

  python3 status-page.py --state state.json --out site/ [--issues-repo owner/name]

The checks are uptime-check.py's, so the page and the alerts agree. An
incident is an issue labeled `incident` in --issues-repo, opened by the
repo's owner or a collaborator; their comments are its updates, and closing
it resolves it. Issues and comments from anyone else are left out.
GITHUB_TOKEN reads the issues. SITE is the site checked.
"""

import argparse
import html
import importlib.util
import json
import os
import re
import sys
import time
import urllib.request
from datetime import datetime, timedelta, timezone

HERE = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location('uptime_check', os.path.join(HERE, 'uptime-check.py'))
uptime = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(uptime)

DAYS = 90
TRUSTED = {'OWNER', 'MEMBER', 'COLLABORATOR'}
# What each part is to someone using Parallax, and the check behind it
COMPONENTS = [
    ('site', 'Website', 'parallax-presentations.com and the editor loading', uptime.check_site),
    ('health', 'Saving and presentations', 'the server and its database', uptime.check_health),
    ('mcp', 'AI connector', 'the MCP server AI apps connect to', uptime.check_mcp),
]
# A part down means a major outage, unless only the AI connector is down
MAJOR = {'site', 'health'}


def now_utc():
    return datetime.now(timezone.utc)


def iso(t):
    return t.strftime('%Y-%m-%dT%H:%M:%SZ')


# ── Checks ──────────────────────────────────────────────────────────────

def run_checks(site, checks=None):
    """{key: {'ok', 'ms'}}; a failure is tried again after 20 s first."""
    out = {}
    for key, _name, _desc, fn in (checks or COMPONENTS):
        for attempt in range(2):
            t0 = time.monotonic()
            try:
                err = fn(site)
            except Exception as e:  # timeouts, DNS, TLS, refused
                err = f'{type(e).__name__}: {e}'
            ms = int((time.monotonic() - t0) * 1000)
            if not err:
                break
            if attempt == 0:
                time.sleep(20)
        out[key] = {'ok': not err, 'ms': ms}
        if err:
            print(f'DOWN {key}: {err}', file=sys.stderr)
    return out


def update_state(state, results, t):
    """Adds one round of checks to the per-day counts, keeping DAYS days."""
    days = state.setdefault('days', {})
    day = days.setdefault(t.strftime('%Y-%m-%d'), {})
    since = state.setdefault('downSince', {})
    for key, r in results.items():
        n = day.setdefault(key, [0, 0])
        n[0] += 1
        n[1] += 1 if r['ok'] else 0
        if r['ok']:
            since.pop(key, None)
        else:
            since.setdefault(key, iso(t))
    cutoff = (t - timedelta(days=DAYS)).strftime('%Y-%m-%d')
    for d in [d for d in days if d < cutoff]:
        del days[d]
    state['last'] = {'at': iso(t), 'components': results}
    return state


# ── Incidents ───────────────────────────────────────────────────────────

def gh_get(url, token):
    h = {'Accept': 'application/vnd.github+json', 'User-Agent': 'parallax-status'}
    if token:
        h['Authorization'] = 'Bearer ' + token
    with urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=20) as r:
        return json.load(r)


def fetch_incidents(repo, token, t):
    since = iso(t - timedelta(days=DAYS))
    issues = gh_get(f'https://api.github.com/repos/{repo}/issues?labels=incident&state=all&per_page=50&since={since}', token)
    out = []
    for i in issues:
        if 'pull_request' in i or i.get('author_association') not in TRUSTED:
            continue
        comments = gh_get(i['comments_url'] + '?per_page=100', token) if i.get('comments') else []
        out.append({
            'number': i['number'], 'title': i['title'], 'body': i.get('body') or '',
            'open': i['state'] == 'open', 'createdAt': i['created_at'], 'closedAt': i.get('closed_at'),
            'updates': [{'at': c['created_at'], 'body': c.get('body') or ''}
                        for c in comments if c.get('author_association') in TRUSTED],
        })
    out.sort(key=lambda x: x['createdAt'], reverse=True)
    return out


# ── Page ────────────────────────────────────────────────────────────────

def text_html(s):
    """An issue's text as safe HTML: escaped, links made, paragraphs kept."""
    s = html.escape(s.strip())
    s = re.sub(r'(https?://[^\s<>&"]+)', r'<a href="\1" rel="nofollow noopener">\1</a>', s)
    paras = [p.replace('\n', '<br>') for p in re.split(r'\n\s*\n', s) if p.strip()]
    return ''.join(f'<p>{p}</p>' for p in paras)


def when(ts):
    return f'<time datetime="{html.escape(ts)}">{html.escape(ts.replace("T", " ").replace("Z", " UTC"))}</time>'


def overall(results, incidents):
    down = [k for k, r in results.items() if not r['ok']]
    if any(k in MAJOR for k in down):
        return 'major', 'Major outage'
    if down:
        return 'partial', 'Partial outage'
    if any(i['open'] for i in incidents):
        return 'incident', 'Investigating an incident'
    return 'ok', 'All systems operational'


def uptime_pct(state, key, days):
    checks = ok = 0
    for d in days:
        n = state['days'].get(d, {}).get(key)
        if n:
            checks += n[0]
            ok += n[1]
    return (100 * ok / checks) if checks else None


def bar_class(p):
    if p is None:
        return 'none'
    if p >= 99.95:
        return 'up'
    if p >= 99:
        return 'minor'
    if p >= 95:
        return 'partial'
    return 'down'


def render(state, incidents, t, site):
    results = state['last']['components']
    level, headline = overall(results, incidents)
    days = [(t - timedelta(days=DAYS - 1 - i)).strftime('%Y-%m-%d') for i in range(DAYS)]

    comps = []
    for key, name, desc, _fn in COMPONENTS:
        r = results.get(key, {'ok': True})
        cells = []
        for d in days:
            p = uptime_pct(state, key, [d])
            label = f'{d}: no data' if p is None else f'{d}: {p:.2f}% up'
            cells.append(f'<span class="cell {bar_class(p)}" title="{label}"></span>')
        total = uptime_pct(state, key, days)
        since = state.get('downSince', {}).get(key)
        status = 'Operational' if r['ok'] else 'Down' + (f' since {when(since)}' if since else '')
        comps.append(f'''
      <section class="comp">
        <div class="comp-head">
          <div><h2>{name}</h2><p class="desc">{desc}</p></div>
          <span class="state {'up' if r['ok'] else 'down'}">{status}</span>
        </div>
        <div class="bars" role="img" aria-label="{name}: uptime by day, last {DAYS} days">{''.join(cells)}</div>
        <div class="bars-foot"><span>{DAYS} days ago</span><span>{'' if total is None else f'{total:.2f}% uptime'}</span><span>Today</span></div>
      </section>''')

    def incident_html(i):
        ups = ''.join(f'<li><div class="meta">Update · {when(u["at"])}</div>{text_html(u["body"])}</li>'
                      for u in reversed(i['updates']))
        state_line = 'Resolved ' + when(i['closedAt']) if not i['open'] and i['closedAt'] else 'Ongoing'
        return f'''
      <article class="incident {'open' if i['open'] else 'closed'}">
        <h3>{html.escape(i['title'])}</h3>
        <div class="meta">{state_line} · posted {when(i['createdAt'])}</div>
        <ul class="updates">{ups}<li><div class="meta">Posted · {when(i['createdAt'])}</div>{text_html(i['body'])}</li></ul>
      </article>'''

    open_inc = ''.join(incident_html(i) for i in incidents if i['open'])
    past = ''.join(incident_html(i) for i in incidents if not i['open'])

    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Parallax status</title>
<meta name="description" content="Whether Parallax is up, its uptime, and any incidents.">
<meta http-equiv="refresh" content="300">
<style>
:root {{ --bg:#fafaf9; --card:#fff; --ink:#1f1f22; --muted:#6b6b72; --line:#e6e6e3;
  --up:#2f9e5b; --minor:#8cc9a0; --partial:#e0a33a; --down:#d0453f; --none:#e4e4e1; --accent:#2d5be3; }}
@media (prefers-color-scheme: dark) {{ :root {{ --bg:#141416; --card:#1c1c1f; --ink:#ececee; --muted:#9b9ba3;
  --line:#2c2c30; --none:#2f2f33; --minor:#3f7d55; --accent:#7d9cff; }} }}
* {{ box-sizing:border-box }}
body {{ margin:0; background:var(--bg); color:var(--ink); font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif }}
main {{ max-width:760px; margin:0 auto; padding:32px 16px 48px }}
header {{ display:flex; align-items:baseline; justify-content:space-between; gap:12px; flex-wrap:wrap; margin-bottom:20px }}
header h1 {{ font-size:22px; margin:0 }} header a {{ color:var(--muted); font-size:14px }}
.banner {{ border-radius:10px; padding:16px 18px; font-weight:600; font-size:18px; color:#fff; margin-bottom:24px }}
.banner.ok {{ background:var(--up) }} .banner.partial,.banner.incident {{ background:var(--partial); color:#1f1f22 }} .banner.major {{ background:var(--down) }}
.comp,.incident {{ background:var(--card); border:1px solid var(--line); border-radius:10px; padding:16px 18px; margin-bottom:12px }}
.comp-head {{ display:flex; justify-content:space-between; gap:12px; align-items:flex-start }}
h2 {{ font-size:16px; margin:0 }} .desc {{ margin:2px 0 0; color:var(--muted); font-size:14px }}
.state {{ font-size:14px; font-weight:600; white-space:nowrap }} .state.up {{ color:var(--up) }} .state.down {{ color:var(--down) }}
.bars {{ display:flex; gap:2px; margin-top:14px; height:30px }}
.cell {{ flex:1; border-radius:2px; background:var(--none) }}
.cell.up {{ background:var(--up) }} .cell.minor {{ background:var(--minor) }} .cell.partial {{ background:var(--partial) }} .cell.down {{ background:var(--down) }}
.bars-foot {{ display:flex; justify-content:space-between; color:var(--muted); font-size:12px; margin-top:6px }}
h2.section {{ font-size:18px; margin:32px 0 12px }}
.incident h3 {{ margin:0; font-size:16px }} .incident.open {{ border-left:4px solid var(--partial) }}
.meta {{ color:var(--muted); font-size:13px }}
.updates {{ list-style:none; padding:0; margin:10px 0 0 }} .updates li {{ border-top:1px solid var(--line); padding:8px 0 }}
.updates p {{ margin:4px 0 }} a {{ color:var(--accent) }}
.empty {{ color:var(--muted) }}
footer {{ color:var(--muted); font-size:13px; margin-top:32px; border-top:1px solid var(--line); padding-top:16px }}
@media (max-width:520px) {{ .bars {{ gap:1px }} }}
</style>
</head>
<body>
<main>
  <header><h1>Parallax status</h1><a href="{html.escape(site)}">{html.escape(site.split('//')[-1])}</a></header>
  <div class="banner {level}" role="status">{headline}</div>
  {('<h2 class="section">Ongoing</h2>' + open_inc) if open_inc else ''}
  {''.join(comps)}
  <h2 class="section">Past incidents</h2>
  {past or f'<p class="empty">No incidents in the last {DAYS} days.</p>'}
  <footer>
    <p>Checked every 5 minutes from outside Parallax's servers. Last checked {when(state['last']['at'])}.</p>
    <p>Monitored around the clock; support answers during US Central daytime hours at
    <a href="mailto:support@parallax-presentations.com">support@parallax-presentations.com</a>.</p>
  </footer>
</main>
<script>
for (const t of document.querySelectorAll('time[datetime]')) {{
  const d = new Date(t.getAttribute('datetime'))
  if (!isNaN(d)) t.textContent = d.toLocaleString(undefined, {{ dateStyle: 'medium', timeStyle: 'short' }})
}}
</script>
</body>
</html>
'''


def public_json(state, incidents):
    results = state['last']['components']
    level, headline = overall(results, incidents)
    return {
        'status': level, 'summary': headline, 'checkedAt': state['last']['at'],
        'components': {k: {'name': n, 'ok': results.get(k, {}).get('ok', True)} for k, n, _d, _f in COMPONENTS},
        'incidents': [{k: i[k] for k in ('title', 'open', 'createdAt', 'closedAt')} for i in incidents],
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--state', required=True, help='the uptime history, kept between runs')
    ap.add_argument('--out', required=True, help='folder to write the page into')
    ap.add_argument('--issues-repo', help='owner/name whose `incident` issues are posted')
    ap.add_argument('--no-check', action='store_true', help='rebuild from the state only (an issue changed)')
    args = ap.parse_args()
    site = os.environ.get('SITE', 'https://parallax-presentations.com').rstrip('/')
    t = now_utc()

    try:
        with open(args.state) as f:
            state = json.load(f)
    except (OSError, ValueError):
        state = {}
    if args.no_check and state.get('last'):
        pass
    else:
        update_state(state, run_checks(site), t)

    incidents = state.get('incidents', [])
    if args.issues_repo:
        try:
            incidents = fetch_incidents(args.issues_repo, os.environ.get('GITHUB_TOKEN'), t)
            state['incidents'] = incidents
        except Exception as e:  # keep the last ones the page showed
            print(f'incidents not read: {e}', file=sys.stderr)

    os.makedirs(args.out, exist_ok=True)
    with open(os.path.join(args.out, 'index.html'), 'w') as f:
        f.write(render(state, incidents, t, site))
    with open(os.path.join(args.out, 'status.json'), 'w') as f:
        json.dump(public_json(state, incidents), f, indent=1)
    with open(args.state, 'w') as f:
        json.dump(state, f)
    print(overall(state['last']['components'], incidents)[1])


if __name__ == '__main__':
    main()
