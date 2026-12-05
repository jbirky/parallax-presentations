// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// What a session of the real-device run adds to a device's caps: BrowserStack
// Local (its tunnel's identifier, from the workflow), and the build and name
// its dashboard groups sessions by.
export function deviceCaps(caps: Record<string, string>, name: string): Record<string, string> {
  const local = process.env.BROWSERSTACK_LOCAL_IDENTIFIER
  return {
    ...caps,
    'browserstack.local': 'true',
    ...(local ? { 'browserstack.localIdentifier': local } : {}),
    build: process.env.GITHUB_SHA ? `parallax ${process.env.GITHUB_SHA.slice(0, 8)}` : 'local',
    name,
  }
}
