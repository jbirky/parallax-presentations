# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (c) 2026 Parallax Presentations LLC
"""Alerts for the monitor scripts: a push through ntfy (its phone app shows
it like a text message), with an email copy when NTFY_EMAIL is set, and the
state that keeps a problem from alerting again every few minutes.

Settings (environment, or a KEY=value file the scripts read first):
  NTFY_URL     https://ntfy.sh/<a long random topic>, or your own ntfy server
  NTFY_TOKEN   an access token, if the topic is protected
  NTFY_EMAIL   also email each alert to this address (ntfy forwards it; ntfy.sh
               needs an account and NTFY_TOKEN for that, else the push goes alone)
  REPEAT_MINUTES  alert again about a problem that lasts this long (120)
"""

import json
import os
import sys
import time
import urllib.error
import urllib.request


def load_env(path):
    """KEY=value lines into os.environ, without overriding what's set."""
    if not path or not os.path.exists(path):
        return
    with open(path) as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith('#') or '=' not in line:
                continue
            k, v = line.split('=', 1)
            os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def send(title, message, priority='high', tags=None):
    url = os.environ.get('NTFY_URL')
    if not url:
        print(f'[no NTFY_URL] {title}: {message}', file=sys.stderr)
        return False
    headers = {'Title': title, 'Priority': priority}
    if tags:
        headers['Tags'] = ','.join(tags)
    if os.environ.get('NTFY_TOKEN'):
        headers['Authorization'] = 'Bearer ' + os.environ['NTFY_TOKEN']
    if os.environ.get('NTFY_EMAIL'):
        headers['Email'] = os.environ['NTFY_EMAIL']
    def post(h):
        req = urllib.request.Request(url, data=message.encode(), headers=h, method='POST')
        with urllib.request.urlopen(req, timeout=15) as r:
            return 200 <= r.status < 300
    try:
        return post(headers)
    except urllib.error.HTTPError as e:
        # ntfy refuses the whole message when it won't send the email copy
        # (ntfy.sh sends none for anonymous publishers): send the push alone
        body = e.read().decode('utf-8', 'replace')[:200]
        print(f'ntfy refused it ({e.code}): {body}', file=sys.stderr)
        if 'Email' in headers:
            try:
                return post({k: v for k, v in headers.items() if k != 'Email'})
            except Exception as e2:
                print(f'ntfy failed without the email too: {e2}', file=sys.stderr)
        return False
    except Exception as e:  # an alert that can't be sent mustn't stop the check
        print(f'ntfy failed: {e}', file=sys.stderr)
        return False


def notify_changes(name, problems, state_file, now=None):
    """problems: {key: description}. Alerts on new problems, repeats ones
    still there after REPEAT_MINUTES, and says when they clear. Returns the
    keys alerted on."""
    now = now or time.time()
    repeat = float(os.environ.get('REPEAT_MINUTES', '120')) * 60
    try:
        with open(state_file) as f:
            state = json.load(f)
    except (OSError, ValueError):
        state = {}

    fresh, again = [], []
    for key, desc in problems.items():
        s = state.get(key)
        if s is None:
            state[key] = {'since': now, 'alerted': now}
            fresh.append(desc)
        elif now - s['alerted'] >= repeat:
            s['alerted'] = now
            mins = int((now - s['since']) / 60)
            again.append(f'{desc} (for {mins} min)')
    cleared = [k for k in state if k not in problems]
    for k in cleared:
        del state[k]

    if fresh or again:
        lines = fresh + again
        send(f'{name}: {len(lines)} problem' + ('s' if len(lines) > 1 else ''),
             '\n'.join(lines), priority='urgent' if fresh else 'high', tags=['rotating_light'])
    if cleared:
        send(f'{name}: recovered', 'Cleared: ' + ', '.join(cleared), priority='default', tags=['white_check_mark'])

    os.makedirs(os.path.dirname(state_file) or '.', exist_ok=True)
    tmp = state_file + '.tmp'
    with open(tmp, 'w') as f:
        json.dump(state, f)
    os.replace(tmp, state_file)
    return fresh + again
