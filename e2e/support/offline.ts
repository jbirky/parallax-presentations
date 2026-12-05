// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Keeps every page of a browser context off the network, as errors.ts does
// for the present-mode specs: other hosts' stylesheets and scripts are empty.

import type { BrowserContext } from '@playwright/test'

export async function offline(context: BrowserContext, origin: string) {
  await context.route(url => /^https?:$/.test(url.protocol) && url.origin !== origin, route => {
    const kind = route.request().resourceType()
    const type = kind === 'stylesheet' ? 'text/css' : kind === 'script' ? 'text/javascript' : ''
    // Decks are sandboxed (origin null), so what they ask for needs CORS
    const headers = { 'Access-Control-Allow-Origin': '*' }
    return type ? route.fulfill({ status: 200, contentType: type, headers, body: '' }) : route.fulfill({ status: 204, headers, body: '' })
  })
}
