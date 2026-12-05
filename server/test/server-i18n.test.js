// The server's emails in each language (server/i18n) and the language a
// request reads in (services/locale.js requestLocale)
const { test } = require('node:test')
const assert = require('node:assert')
const { serverT, formatDay } = require('../i18n')
const { requestLocale } = require('../services/locale')
const { teamInviteEmail } = require('../services/team-invite-email')

test('serverT translates, fills placeholders and falls back to English', () => {
  assert.equal(serverT('en', 'email.signIn.subject', { code: '123456' }), '123456 is your Parallax sign-in code')
  assert.match(serverT('es', 'email.signIn.subject', { code: '123456' }), /^123456 es tu código/)
  assert.match(serverT('es-MX', 'email.signIn.body', { code: '1' }), /código/)
  assert.equal(serverT('ko', 'email.signIn.subject', { code: '9' }), '9 is your Parallax sign-in code')
  assert.equal(serverT('es', 'email.nope'), 'email.nope')
})

test('formatDay writes the date as the language does', () => {
  assert.equal(formatDay('en', '2026-12-20T00:00:00Z'), 'December 20, 2026')
  assert.equal(formatDay('es', '2026-12-20T00:00:00Z'), '20 de diciembre de 2026')
  assert.equal(formatDay('zh', '2026-12-20T00:00:00Z'), '2026年12月20日')
})

test('requestLocale reads the cookie, then Accept-Language', () => {
  assert.equal(requestLocale({ cookie: 'a=1; parallax_locale=zh', 'accept-language': 'es' }), 'zh')
  assert.equal(requestLocale({ 'accept-language': 'ko;q=0.9, pt-BR;q=0.8, en;q=0.5' }), 'pt')
  assert.equal(requestLocale(new Headers({ 'accept-language': 'fr-CA' })), 'fr')
  assert.equal(requestLocale({ 'accept-language': 'ko' }), null)
  assert.equal(requestLocale(undefined), null)
})

test('a team invitation in Spanish', () => {
  const m = teamInviteEmail({ teamName: 'Laboratorio', invitedBy: 'Ana', role: 'viewer', email: 'b@x.org', expiresAt: '2026-12-20T00:00:00Z', url: 'https://x/teams/join/t', origin: 'https://x', locale: 'es' })
  assert.equal(m.subject, 'Ana te invitó a Laboratorio en Parallax')
  assert.ok(m.text.includes('hasta el 20 de diciembre de 2026'))
  assert.ok(m.html.includes('<html lang="es">'))
  assert.ok(m.html.includes('Unirte a Laboratorio'))
})
