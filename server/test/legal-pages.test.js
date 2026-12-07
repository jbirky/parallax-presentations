// The hosted site's legal pages (services/legal-pages.js): the privacy policy
// at /privacy, from server/content/privacy.md, in the site pages' shell, and
// linked from their footer. Needs no server: the route is a line in
// index.js, and self-hosted.test.js checks a self-hosted copy has no policy.

const { describe, it } = require('node:test')
const assert = require('node:assert/strict')

process.env.PARALLAX_MODE = 'cloud'
const { legalPage, securityTxt } = require('../services/legal-pages')
const { sitePage } = require('../services/site-pages')

const origin = 'https://parallax-presentations.com'

describe('the privacy policy page', () => {
  it('draws the policy from its Markdown, with its head tags, and links its address', async () => {
    const page = await legalPage('privacy', { origin, analytics: null, index: true })
    assert.match(page, /<title>Privacy policy · Parallax<\/title>/)
    assert.match(page, /<link rel="canonical" href="https:\/\/parallax-presentations\.com\/privacy" \/>/)
    assert.match(page, /<article class="legal"><h1>Privacy policy<\/h1>/)
    for (const heading of ['What we collect', 'How we use it', 'AI apps and agents', 'Who else handles your data', 'Cookies', 'Your choices and rights', 'Contact']) {
      assert.match(page, new RegExp(`<h2>${heading}</h2>`), heading)
    }
    assert.match(page, /<table>[\s\S]*<td>Cloudflare<\/td>[\s\S]*<\/table>/)
    assert.match(page, /<a href="mailto:support@parallax-presentations\.com">support@parallax-presentations\.com<\/a>/)
    assert.equal(await legalPage('terms', { origin }), null)
  })

  it('is linked from the footer of the hosted site’s own pages', () => {
    assert.match(sitePage({ meta: '', main: '' }), /<a href="\/privacy">Privacy<\/a>/)
  })
})

describe('the support page', () => {
  it('leads to the docs, says how to report a problem, and gives the support address', async () => {
    const page = await legalPage('support', { origin, analytics: null, index: true })
    assert.match(page, /<title>Help and support · Parallax<\/title>/)
    assert.match(page, /<link rel="canonical" href="https:\/\/parallax-presentations\.com\/support" \/>/)
    for (const heading of ['Find an answer in the docs', 'Report a problem', 'Email us']) {
      assert.match(page, new RegExp(`<h2>${heading}</h2>`), heading)
    }
    assert.match(page, /<a href="\/#docs">docs<\/a>/)
    assert.match(page, /<strong>Report a problem…<\/strong> from the <strong>Help<\/strong> menu/)
    assert.match(page, /<a href="mailto:support@parallax-presentations\.com">support@parallax-presentations\.com<\/a>/)
    // Questions about paying, open one at a time, under a heading the landing page links to
    assert.match(page, /<h2 id="questions-about-paying">Questions about paying<\/h2>/)
    assert.ok((page.match(/<details><summary>/g) || []).length >= 5)
    assert.match(page, /<summary>Who gets the education price\?<\/summary>/)
    // The header is the landing page's nav, Support among its tabs
    assert.match(page, /<nav aria-label="Main">[\s\S]*>Support<\/a>[\s\S]*<\/nav>/)
    // Its address isn't linked twice over
    assert.doesNotMatch(page, /<a href="mailto:[^"]*"><a /)
  })

  it('is linked from the footer of the hosted site’s own pages', () => {
    assert.match(sitePage({ meta: '', main: '' }), /<a href="\/support">Help<\/a>/)
  })

  it('shows the support page in the reader’s language when it’s translated, and the privacy policy in English', async () => {
    const fs = require('node:fs')
    const path = require('node:path')
    const de = await legalPage('support', { origin, lang: 'de' })
    assert.match(de, /<html lang="de">/)
    assert.ok(de.includes(require('../i18n/locales/de.json').site.support.title))
    const md = fs.readFileSync(path.join(__dirname, '../content/support.de.md'), 'utf8')
    assert.ok(de.includes(md.match(/^# (.+)$/m)[1]))
    assert.doesNotMatch(de, /<h1>Help and support<\/h1>/)
    const privacy = await legalPage('privacy', { origin, lang: 'de' })
    assert.match(privacy, /<html lang="en">/)
    // A language without a translation gets the English page
    assert.match(await legalPage('support', { origin, lang: 'xx' }), /<h1>Help and support<\/h1>/)
  })
})

describe('the security page', () => {
  it('says where data is kept, what is encrypted, and how to report a vulnerability', async () => {
    const page = await legalPage('security', { origin, analytics: null, index: true })
    assert.match(page, /<title>Security · Parallax<\/title>/)
    assert.match(page, /<link rel="canonical" href="https:\/\/parallax-presentations\.com\/security" \/>/)
    for (const heading of ['Where your data is kept', 'In transit', 'Accounts and access', 'Reporting a security problem']) {
      assert.match(page, new RegExp(`<h2>${heading}</h2>`), heading)
    }
    assert.match(page, /AES-256-GCM/)
    assert.match(page, /<a href="\/privacy">privacy policy<\/a>/)
    assert.match(page, /<a href="\/\.well-known\/security\.txt">security\.txt<\/a>/)
  })

  it('is linked from the privacy policy and the footer of the hosted site’s own pages', async () => {
    assert.match(await legalPage('privacy', { origin, analytics: null, index: true }), /<a href="\/security">security page<\/a>/)
    assert.match(sitePage({ meta: '', main: '' }), /<a href="\/security">Security<\/a>/)
  })
})

describe('security.txt', () => {
  it('gives a contact, the security page and an expiry under a year away, as RFC 9116 asks', () => {
    const txt = securityTxt({ origin, now: new Date('2026-11-29T15:00:00Z') })
    assert.equal(txt, [
      'Contact: mailto:support@parallax-presentations.com',
      'Expires: 2027-05-28T00:00:00Z',
      'Policy: https://parallax-presentations.com/security',
      'Preferred-Languages: en',
      'Canonical: https://parallax-presentations.com/.well-known/security.txt',
      '',
    ].join('\n'))
  })
})
