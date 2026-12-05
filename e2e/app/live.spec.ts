// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (c) 2026 Parallax Presentations LLC

// Share links, live sessions, polls and co-editing, against the real server
// (support/live-server.ts).

import fs from 'node:fs'
import path from 'node:path'
import { devices, type Page } from '@playwright/test'
import { test, expect, type Live } from '../support/live-server'
import { canvas, elements, mod, openEditor } from '../support/app'

// A phone's screen, touch and user agent, but not isMobile, which Firefox lacks
const { isMobile: _, defaultBrowserType: __, ...phone } = devices['iPhone 15']

const words = (id: string, content: string) => ({ id, type: 'text', x: 100, y: 100, width: 600, height: 80, zIndex: 1, content: `<p>${content}</p>` })
const poll = { id: 'q1', type: 'poll', x: 100, y: 60, width: 760, height: 420, zIndex: 1, question: 'Which way is up?', options: ['This way', 'That way'], showResults: 'live' }
const slides = () => [
  { id: 's1', notes: '', elements: [words('a', 'First slide')] },
  { id: 's2', notes: '', elements: [words('b', 'Second slide')] },
  { id: 's3', notes: '', elements: [poll] },
]

test('a share link opens on a phone, and stops when sharing does', async ({ live }) => {
  const owner = await live.person('owner')
  const { id } = await owner.call('POST', '/api/presentations', { title: 'Shared talk', slides: slides() })
  const { token } = await owner.call('POST', `/api/presentations/${id}/share`)
  const page = await live.audience(phone)
  await page.goto(`/share/${token}`)
  await expect(page.locator('.reveal .slides section[data-slide-id]')).toHaveCount(3)
  // Seen, not only there: a deck whose script failed stays hidden
  await expect(page.locator('section.present')).toContainText('First slide')
  await expect(page.locator('section.present p').first()).toBeVisible()
  await owner.call('DELETE', `/api/presentations/${id}/share`)
  expect((await page.request.get(`/share/${token}`)).status()).toBe(404)
})

test('a live session: the audience sees the deck, and a phone’s vote lands', async ({ live }) => {
  const owner = await live.person('owner')
  await owner.call('POST', '/api/presentations', { title: 'Live talk', slides: slides() })
  await openEditor(owner.page, { title: 'Live talk' })
  const popup = owner.page.waitForEvent('popup')
  const started = owner.page.waitForResponse(/\/live\/start$/)
  await owner.page.getByTitle('Present options').click()
  await owner.page.getByRole('button', { name: 'Live Present' }).click()
  const { sessionId } = await (await started).json()
  const presenter = await popup
  const deck = presenter.frameLocator('iframe').first()
  await expect(deck.locator('section.present p').first()).toHaveText('First slide')

  const viewer = await live.audience({ viewport: { width: 960, height: 540 } })
  await viewer.goto(`/live/${sessionId}`)
  await expect(viewer.locator('section.present p').first()).toHaveText('First slide')
  await expect(owner.page.locator('.live-viewers')).toHaveText('1 viewer')

  // The audience goes at its own pace, behind the presenter: → works
  // once the news that the presenter has moved gets there
  const on = (id: string) => viewer.locator(`.slides > section.present[data-slide-id="${id}"]`)
  const onward = (id: string) => expect(async () => {
    await viewer.keyboard.press('ArrowRight')
    await expect(on(id)).toBeVisible({ timeout: 500 })
  }).toPass({ timeout: 10_000 })
  await deck.locator('body').press('ArrowRight')
  await onward('s2')
  // Someone who comes late starts where the presenter is
  const late = await live.audience({ viewport: { width: 960, height: 540 } })
  await late.goto(`/live/${sessionId}`)
  await expect(late.locator('.slides > section.present[data-slide-id="s2"]')).toBeVisible()

  const voter = await live.audience(phone)
  await voter.goto(`/j/${sessionId}`)
  await deck.locator('body').press('ArrowRight')
  await voter.getByRole('button', { name: 'This way' }).click()
  await expect(voter.getByRole('button', { name: 'This way' })).toHaveAttribute('aria-pressed', 'true')
  await expect(deck.locator('.slides > section.present')).toContainText('100%')
  await onward('s3')
  // The audience's copy says where to answer, not how the votes stand
  await expect(on('s3')).toContainText(`/j/${sessionId}`)
  await expect(on('s3')).not.toContainText('100%')

  await owner.page.locator('.live-stop').click()
  await expect.poll(async () => (await voter.request.get(`/live/${sessionId}`)).status()).toBe(404)
})

test('a live viewer can’t go past the slide the presenter is on', async ({ live }) => {
  const owner = await live.person('owner')
  const { id } = await owner.call('POST', '/api/presentations', { title: 'Held back', slides: slides() })
  const { url } = await owner.call('POST', `/api/presentations/${id}/live/start`)
  const viewer = await live.audience({ viewport: { width: 960, height: 540 } })
  await viewer.goto(url)
  await expect(viewer.locator('.slides > section.present')).toContainText('First slide')
  await viewer.keyboard.press('ArrowRight')
  await viewer.waitForTimeout(500)
  await expect(viewer.locator('.slides > section.present')).toContainText('First slide', { timeout: 1000 })
  // And goes on once the presenter has
  await owner.call('POST', `/api${url}/slide`, { flatIndex: 1 })
  await expect(async () => {
    await viewer.keyboard.press('ArrowRight')
    await expect(viewer.locator('.slides > section.present')).toContainText('Second slide', { timeout: 500 })
  }).toPass({ timeout: 10_000 })
  await viewer.keyboard.press('ArrowRight')
  await viewer.waitForTimeout(500)
  await expect(viewer.locator('.slides > section.present')).toContainText('Second slide', { timeout: 1000 })
})

// A started session, a viewer's page on it, and a way to move the presenter
async function following(live: Live, viewer: Page) {
  const owner = await live.person('owner')
  const { id } = await owner.call('POST', '/api/presentations', { title: 'Followed', slides: slides() })
  const { url } = await owner.call('POST', `/api/presentations/${id}/live/start`)
  await viewer.goto(url)
  await expect(viewer.locator('.slides > section.present')).toContainText('First slide')
  const sessionId = url.slice('/live/'.length)
  return {
    stop: () => owner.call('POST', `/api/presentations/${id}/live/stop`, { sessionId }),
    presenterAt: (flatIndex: number) => owner.call('POST', `/api${url}/slide`, { flatIndex }),
    // → works once the viewer has heard the presenter moved
    reaches: (slide: string, timeout = 20_000) => expect(async () => {
      await viewer.keyboard.press('ArrowRight')
      await expect(viewer.locator(`.slides > section.present[data-slide-id="${slide}"]`)).toBeVisible({ timeout: 500 })
    }).toPass({ timeout }),
  }
}

test('a viewer whose tab was frozen in the background catches up', async ({ live, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium lets a test freeze a page')
  const viewer = await live.audience({ viewport: { width: 960, height: 540 } })
  const { presenterAt, reaches } = await following(live, viewer)
  const tab = await viewer.context().newCDPSession(viewer)
  await tab.send('Page.setWebLifecycleState', { state: 'frozen' })
  await presenterAt(1)
  await presenterAt(2)
  await tab.send('Page.setWebLifecycleState', { state: 'active' })
  await reaches('s3')
})

test('a viewer who loses the connection catches up when it returns', async ({ live, expected }) => {
  // What a browser logs for the stream and the requests that fail meanwhile
  expected.push(/^console\.error: .*(ERR_|Failed to load resource|network connection was lost|Could not connect|can.t establish a connection|interrupted)/i)
  const viewer = await live.flaky({ viewport: { width: 960, height: 540 } })
  const { presenterAt, reaches } = await following(live, viewer.page)
  viewer.cut()
  await expect(viewer.page.getByText('RECONNECTING')).toBeVisible()
  // The presenter moves on while the viewer hears nothing
  await presenterAt(1)
  await presenterAt(2)
  viewer.mend()
  await reaches('s3')
  await expect(viewer.page.getByText('RECONNECTING')).toHaveCount(0)
})

// The next time the page asks for its feed, a gateway answers 502, as while the
// server restarts. A browser gives up on such an EventSource for good.
async function badGateway(page: Page, feed = '**/stream') {
  const answered = { times: 0 }
  await page.context().route(feed, route => (answered.times++ ? route.continue() : route.fulfill({ status: 502, body: 'Bad gateway' })))
  return answered
}

test('a viewer reconnects after the gateway answered 502', async ({ live, expected }) => {
  expected.push(/^console\.error: /)
  const viewer = await live.flaky({ viewport: { width: 960, height: 540 } })
  const { presenterAt, reaches } = await following(live, viewer.page)
  const gateway = await badGateway(viewer.page)
  viewer.cut()
  viewer.mend()
  await expect.poll(() => gateway.times).toBeGreaterThan(0)
  await presenterAt(1)
  await reaches('s2')
  await expect(viewer.page.getByText('RECONNECTING')).toHaveCount(0)
})

test('a viewer cut off while the session ended is told so', async ({ live, expected }) => {
  expected.push(/^console\.error: /)
  const viewer = await live.flaky({ viewport: { width: 960, height: 540 } })
  const { stop } = await following(live, viewer.page)
  viewer.cut()
  await expect(viewer.page.getByText('RECONNECTING')).toBeVisible()
  await stop()
  viewer.mend()
  await expect(viewer.page.getByText('ENDED')).toBeVisible({ timeout: 20_000 })
})

test('a phone that reconnects stops saying it is reconnecting', async ({ live, expected }) => {
  expected.push(/^console\.error: /)
  const owner = await live.person('owner')
  const { id } = await owner.call('POST', '/api/presentations', { title: 'Asked', slides: slides() })
  const { sessionId } = await owner.call('POST', `/api/presentations/${id}/live/start`)
  // Picking one of several says something without sending anything: a vote from
  // here would be refused, the relay being another origin
  await owner.call('POST', `/api/live/${sessionId}/poll`, { poll: { ...poll, multiple: true }, state: 'open' })
  const phoned = await live.flaky(phone)
  await phoned.page.goto(`/j/${sessionId}`)
  await phoned.page.getByRole('button', { name: 'This way' }).click()
  await expect(phoned.page.locator('#note')).toContainText('Press Send answer')
  const gateway = await badGateway(phoned.page)
  phoned.cut()
  await expect(phoned.page.locator('#note')).toHaveText('Reconnecting…')
  phoned.mend()
  await expect.poll(() => gateway.times).toBeGreaterThan(0)
  // The same poll is still open: what the note said before comes back
  await expect(phoned.page.locator('#note')).toContainText('Press Send answer', { timeout: 20_000 })
})

test('the presenter’s window opens its feed of votes again after a 502', async ({ live, expected }) => {
  expected.push(/^console\.error: /)
  const owner = await live.person('owner')
  await owner.call('POST', '/api/presentations', { title: 'Counted', slides: slides() })
  await openEditor(owner.page, { title: 'Counted' })
  const gateway = await badGateway(owner.page, '**/presenter')
  const popup = owner.page.waitForEvent('popup')
  const started = owner.page.waitForResponse(/\/live\/start$/)
  // The window's first slide is told, and answered, before anyone is watching
  const told = owner.page.context().waitForEvent('response', r => r.url().endsWith('/slide'))
  await owner.page.getByTitle('Present options').click()
  await owner.page.getByRole('button', { name: 'Live Present' }).click()
  const { sessionId } = await (await started).json()
  const presenter = await popup
  await (await told).finished()
  await expect.poll(() => gateway.times).toBeGreaterThan(0)
  const viewer = await live.audience({ viewport: { width: 960, height: 540 } })
  await viewer.goto(`/live/${sessionId}`)
  // Only the feed can say so: no slide has changed since
  await expect(presenter.locator('.pp-live-count')).toHaveText('1 viewer', { timeout: 20_000 })
})

test('two people edit one presentation, and see each other’s changes', async ({ live }) => {
  const [owner, editor] = [await live.person('owner'), await live.person('editor')]
  const { id } = await owner.call('POST', '/api/presentations', { title: 'Edited together', slides: slides() })
  const { inviteToken } = await owner.call('POST', `/api/presentations/${id}/invite`)
  await editor.call('POST', `/api/invites/${inviteToken}/accept`)
  await Promise.all([owner, editor].map(p => openEditor(p.page, { title: 'Edited together' })))
  for (const p of [owner, editor]) await expect(p.page.getByRole('group', { name: 'Also editing' }).getByRole('button')).toHaveCount(1)

  const type = async (p: typeof owner, what: string) => {
    await elements(p.page).first().dblclick()
    await expect(p.page.locator('.ProseMirror').first()).toBeFocused()
    await p.page.keyboard.press(`${await mod(p.page)}+a`)
    await p.page.keyboard.type(what)
    await p.page.keyboard.press('Escape')
    await p.page.keyboard.press('Escape')
  }
  await type(owner, 'From the owner')
  await expect(elements(editor.page).first()).toHaveText('From the owner')
  await type(editor, 'From the editor')
  await expect(elements(owner.page).first()).toHaveText('From the editor')
  // And in what the server keeps
  await expect.poll(async () => JSON.stringify((await owner.call('GET', `/api/presentations/${id}`)).slides[0])).toContain('From the editor')
})

test('an uploaded picture is kept, and drawn on the slide', async ({ live }) => {
  const owner = await live.person('owner')
  await owner.call('POST', '/api/presentations', { title: 'With a picture', slides: [{ id: 's1', notes: '', elements: [] }] })
  await openEditor(owner.page, { title: 'With a picture' })
  const picture = path.join(__dirname, '../../client/public/social/parallax.jpg')
  await owner.page.getByRole('button', { name: 'Image', exact: true }).first().click()
  const chooser = owner.page.waitForEvent('filechooser')
  await owner.page.getByText('Upload image…').click()
  await (await chooser).setFiles(picture)
  const img = canvas(owner.page).locator('img').first()
  await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0)
  const kept = await owner.page.request.get((await img.getAttribute('src'))!)
  expect((await kept.body()).equals(fs.readFileSync(picture))).toBe(true)
})
