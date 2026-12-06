// Translating with DeepL or Google under the person's own key
// (services/translation-services.js), with the services' answers stubbed:
// what is sent, language codes, empty texts, limits, and refusals said plainly

const { describe, it, afterEach } = require('node:test')
const assert = require('node:assert/strict')
const svc = require('../services/translation-services')

const realFetch = globalThis.fetch
let calls = []
function stub(answer) {
  calls = []
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), init, body: init?.body ? JSON.parse(init.body) : null })
    const { status = 200, body } = typeof answer === 'function' ? answer(calls.at(-1)) : answer
    return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
  }
}
afterEach(() => { globalThis.fetch = realFetch })

describe('translation services', () => {
  it('sends DeepL the texts with its codes and its free API for a free key, and skips empty texts', async () => {
    stub(({ body }) => ({ body: { translations: body.text.map(t => ({ text: `ES:${t}` })) } }))
    const out = await svc.translateTexts({ provider: 'deepl', key: 'abc:fx', texts: ['Hello', '  ', 'Star'], source: 'en', target: 'pt-BR' })
    assert.deepEqual(out, ['ES:Hello', '', 'ES:Star'])
    assert.equal(calls.length, 1)
    assert.equal(calls[0].url, 'https://api-free.deepl.com/v2/translate')
    assert.equal(calls[0].init.headers.Authorization, 'DeepL-Auth-Key abc:fx')
    assert.deepEqual(calls[0].body, { text: ['Hello', 'Star'], source_lang: 'EN', target_lang: 'PT-BR' })
  })

  it('uses DeepL’s paid API for a paid key, and its variants for English and Chinese', async () => {
    stub({ body: { translations: [{ text: 'x' }] } })
    await svc.translateTexts({ provider: 'deepl', key: 'paid', texts: ['Hola'], source: 'es', target: 'en' })
    assert.equal(calls[0].url, 'https://api.deepl.com/v2/translate')
    assert.equal(calls[0].body.target_lang, 'EN-US')
    assert.equal(svc.deeplTarget('zh-Hant'), 'ZH-HANT')
    assert.equal(svc.deeplTarget('zh'), 'ZH-HANS')
    assert.equal(svc.deeplTarget('en-GB'), 'EN-GB')
    assert.equal(svc.deeplTarget('pt'), 'PT-PT')
  })

  it('sends Google plain text with its codes, the key in the query', async () => {
    stub(({ body }) => ({ body: { data: { translations: body.q.map(t => ({ translatedText: `ZH:${t}` })) } } }))
    const out = await svc.translateTexts({ provider: 'google', key: 'k&1', texts: ['Mass'], source: 'en', target: 'zh-TW' })
    assert.deepEqual(out, ['ZH:Mass'])
    assert.equal(calls[0].url, 'https://translation.googleapis.com/language/translate/v2?key=k%261')
    assert.deepEqual(calls[0].body, { q: ['Mass'], source: 'en', target: 'zh-TW', format: 'text' })
    assert.equal(svc.googleLang('pt-BR'), 'pt-BR')
    assert.equal(svc.googleLang('ar'), 'ar')
  })

  it('refuses without a key, an unknown service, or too much at once, before calling anyone', async () => {
    stub({ body: {} })
    await assert.rejects(svc.translateTexts({ provider: 'deepl', key: '', texts: ['a'], source: 'en', target: 'es' }), { status: 400, message: /Add a DeepL key/ })
    await assert.rejects(svc.translateTexts({ provider: 'bing', key: 'k', texts: ['a'], source: 'en', target: 'es' }), { status: 400 })
    await assert.rejects(svc.translateTexts({ provider: 'deepl', key: 'k', texts: Array(51).fill('a'), source: 'en', target: 'es' }), { status: 400, message: /50/ })
    await assert.rejects(svc.translateTexts({ provider: 'deepl', key: 'k', texts: ['a'.repeat(30001)], source: 'en', target: 'es' }), { status: 400 })
    await assert.rejects(svc.translateTexts({ provider: 'deepl', key: 'k', texts: [1], source: 'en', target: 'es' }), { status: 400 })
    assert.equal(calls.length, 0)
  })

  it('says plainly when a quota is used up, a key is refused or a service is busy', async () => {
    stub({ status: 456, body: { message: 'Quota exceeded' } })
    await assert.rejects(svc.translateTexts({ provider: 'deepl', key: 'k', texts: ['a'], source: 'en', target: 'es' }), { status: 402, message: /DeepL quota is used up/ })
    stub({ status: 403, body: { message: 'Forbidden' } })
    await assert.rejects(svc.translateTexts({ provider: 'deepl', key: 'k', texts: ['a'], source: 'en', target: 'es' }), { status: 400, message: /refused the key/ })
    stub({ status: 400, body: { error: { message: 'API key not valid. Please pass a valid API key.' } } })
    await assert.rejects(svc.translateTexts({ provider: 'google', key: 'k', texts: ['a'], source: 'en', target: 'es' }), { status: 400, message: /refused the key/ })
    stub({ status: 429, body: {} })
    await assert.rejects(svc.translateTexts({ provider: 'google', key: 'k', texts: ['a'], source: 'en', target: 'es' }), { status: 429 })
  })

  it('checks a key: a refused one gives the reason, a working or used-up one none', async () => {
    stub({ body: { character_count: 0, character_limit: 500000 } })
    assert.equal(await svc.checkKey('deepl', 'k:fx'), null)
    assert.equal(calls[0].url, 'https://api-free.deepl.com/v2/usage')
    stub({ status: 456, body: {} })
    assert.equal(await svc.checkKey('deepl', 'k'), null)
    stub({ status: 403, body: {} })
    assert.match(await svc.checkKey('google', 'k'), /refused the key/)
  })
})
