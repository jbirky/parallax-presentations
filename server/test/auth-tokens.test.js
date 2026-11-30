// The bearer tokens the browser sends when Better Auth is the sign-in
// provider (server/auth/tokens.js). No database needed.

const { describe, it, before } = require('node:test')
const assert = require('node:assert/strict')
const crypto = require('crypto')

const ORIGIN = 'https://parallax.test'
let tokens, jose

before(async () => {
  process.env.BETTER_AUTH_SECRET = crypto.randomBytes(32).toString('hex')
  tokens = require('../auth/tokens')
  jose = require('jose')
})

const claimsOf = token => JSON.parse(Buffer.from(token.split('.')[1], 'base64url'))
const headerOf = token => JSON.parse(Buffer.from(token.split('.')[0], 'base64url'))

describe('API tokens', () => {
  it('names the user and session, for ten minutes', async () => {
    const { token, expiresAt } = await tokens.mintToken({ userId: 'u1', sessionId: 's1', origin: ORIGIN })
    const claims = await tokens.verifyToken(token, { origin: ORIGIN })
    assert.equal(claims.sub, 'u1')
    assert.equal(claims.sid, 's1')
    assert.equal(claims.iss, ORIGIN)
    assert.equal(claims.aud, `${ORIGIN}/api`)
    assert.equal(claims.exp - claims.iat, 600)
    assert.ok(Math.abs(expiresAt - (Date.now() + 600_000)) < 5000)
    assert.deepEqual(headerOf(token), { alg: 'HS256', typ: 'JWT' })
  })

  it('refuses an expired token', async () => {
    const { token } = await tokens.mintToken({ userId: 'u1', sessionId: 's1', origin: ORIGIN, ttl: -60 })
    await assert.rejects(tokens.verifyToken(token, { origin: ORIGIN }), { code: 'ERR_JWT_EXPIRED' })
  })

  it('refuses a token from another site', async () => {
    const { token } = await tokens.mintToken({ userId: 'u1', sessionId: 's1', origin: 'https://dev.parallax.test' })
    await assert.rejects(tokens.verifyToken(token, { origin: ORIGIN }), { code: 'ERR_JWT_CLAIM_VALIDATION_FAILED' })
  })

  it('refuses a token signed with another key', async () => {
    const other = new jose.SignJWT({ sid: 's1' }).setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
      .setSubject('u1').setIssuer(ORIGIN).setAudience(`${ORIGIN}/api`).setIssuedAt().setExpirationTime('10m')
    const token = await other.sign(crypto.randomBytes(32))
    await assert.rejects(tokens.verifyToken(token, { origin: ORIGIN }), { code: 'ERR_JWS_SIGNATURE_VERIFICATION_FAILED' })
  })

  it('refuses a token whose claims were changed', async () => {
    const { token } = await tokens.mintToken({ userId: 'u1', sessionId: 's1', origin: ORIGIN })
    const [h, , s] = token.split('.')
    const forged = `${h}.${Buffer.from(JSON.stringify({ ...claimsOf(token), sub: 'admin' })).toString('base64url')}.${s}`
    await assert.rejects(tokens.verifyToken(forged, { origin: ORIGIN }))
  })

  it('refuses an unsigned token', async () => {
    const { token } = await tokens.mintToken({ userId: 'u1', sessionId: 's1', origin: ORIGIN })
    const none = `${Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url')}.${token.split('.')[1]}.`
    await assert.rejects(tokens.verifyToken(none, { origin: ORIGIN }))
  })

  it('refuses an OAuth access token shape (typ at+jwt), even with the right key', async () => {
    const { token } = await tokens.mintToken({ userId: 'u1', sessionId: 's1', origin: ORIGIN })
    const claims = claimsOf(token)
    const key = new Uint8Array(crypto.hkdfSync('sha256', process.env.BETTER_AUTH_SECRET, '', 'parallax-api-token-v1', 32))
    const at = await new jose.SignJWT(claims).setProtectedHeader({ alg: 'HS256', typ: 'at+jwt' }).sign(key)
    await assert.rejects(tokens.verifyToken(at, { origin: ORIGIN }), { code: 'ERR_JWT_CLAIM_VALIDATION_FAILED' })
  })

  it('reads the bearer token from the Authorization header', () => {
    const req = header => ({ get: name => (name === 'authorization' ? header : undefined) })
    assert.equal(tokens.bearerToken(req('Bearer abc.def.ghi')), 'abc.def.ghi')
    assert.equal(tokens.bearerToken(req('bearer abc')), 'abc')
    assert.equal(tokens.bearerToken(req('Basic abc')), null)
    assert.equal(tokens.bearerToken(req(undefined)), null)
  })
})
