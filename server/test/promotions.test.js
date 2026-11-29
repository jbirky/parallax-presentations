// /admin › Plans › Promotions (services/promotions.js): plans for a set time,
// invite rewards, and Stripe promotion codes against a fake Stripe. Needs
// TEST_DATABASE_URL, like collaboration.test.js.

const { describe, it, before, after } = require('node:test')
const assert = require('node:assert/strict')
const path = require('path')
const { DB, startCloudServer } = require('./helpers')

const skip = DB ? false : 'TEST_DATABASE_URL is not set'
const DAY = 24 * 3600 * 1000

// The parts of Stripe promotion codes use: coupons and promotion codes
function fakeStripe() {
  const fake = { coupons: new Map(), codes: new Map(), n: 0 }
  fake.client = {
    coupons: {
      create: async args => { const c = { id: `coupon_${++fake.n}`, valid: true, ...args }; fake.coupons.set(c.id, c); return c },
      del: async id => { fake.coupons.delete(id); return { id, deleted: true } },
    },
    promotionCodes: {
      create: async args => {
        if ([...fake.codes.values()].some(c => c.active && c.code === args.code)) {
          throw Object.assign(new Error('An active promotion code with `code: TAKEN` already exists.'), { type: 'StripeInvalidRequestError' })
        }
        const pc = { id: `promo_${++fake.n}`, object: 'promotion_code', active: true, times_redeemed: 0, created: Math.floor(Date.now() / 1000),
          max_redemptions: null, expires_at: null, restrictions: {}, ...args }
        fake.codes.set(pc.id, pc)
        return pc
      },
      list: async () => ({ data: [...fake.codes.values()].map(pc => ({ ...pc, promotion: { type: 'coupon', coupon: fake.coupons.get(pc.promotion.coupon) } })) }),
      update: async (id, { active }) => {
        const pc = fake.codes.get(id)
        pc.active = active
        return { ...pc, promotion: { type: 'coupon', coupon: fake.coupons.get(pc.promotion.coupon) } }
      },
    },
  }
  return fake
}

describe('promotions in /admin', { skip }, () => {
  let t, call, pool, stripe, admin, someone, payer

  before(async () => {
    stripe = fakeStripe()
    const file = require.resolve('stripe', { paths: [path.join(__dirname, '..')] })
    require.cache[file] = { id: file, filename: file, loaded: true, exports: () => stripe.client, children: [], paths: [] }
    t = await startCloudServer()
    ;({ call, pool } = t)
    ;[admin, someone, payer] = ['promo-admin', 'promo-someone', 'promo-payer'].map(t.user)
    process.env.ADMIN_USER_IDS = admin
    for (const who of [admin, someone, payer]) await call(who, 'GET', '/api/me')
    await pool.query("UPDATE users SET stripe_subscription_id = 'sub_promo' WHERE auth_id = $1", [payer])
  })
  after(async () => {
    delete process.env.PARALLAX_BILLING
    delete process.env.STRIPE_SECRET_KEY
    await t?.stop()
  })

  const account = async who => (await pool.query('SELECT id, plan, plan_expires_at FROM users WHERE auth_id = $1', [who])).rows[0]

  it('is for admins only', async () => {
    assert.equal((await call(someone, 'GET', '/api/admin/promotions')).status, 404)
    assert.equal((await call(someone, 'POST', '/api/admin/promotions/grants', { email: `${someone}@test.local`, plan: 'pro', days: 30 })).status, 404)
  })

  it('gives a plan for a set time by email, lists it, and ends it', async () => {
    const res = await call(admin, 'POST', '/api/admin/promotions/grants', { email: `${someone}@TEST.local`, plan: 'pro', days: 90, note: 'Workshop' })
    assert.equal(res.status, 201, JSON.stringify(res.body))
    const a = await account(someone)
    assert.equal(a.plan, 'pro')
    assert.ok(Math.abs(a.plan_expires_at.getTime() - (Date.now() + 90 * DAY)) < 60 * 1000)
    assert.equal((await call(someone, 'GET', '/api/me')).body.plan, 'pro')

    const listed = (await call(admin, 'GET', '/api/admin/promotions')).body
    const row = listed.temporary.find(r => r.userId === a.id)
    assert.equal(row.note, 'Workshop')
    assert.equal(row.grantedBy, `${admin}@test.local`)
    assert.equal(listed.billing, false)
    assert.equal(listed.codes, null)
    assert.ok(listed.plans.includes('pro') && !listed.plans.includes('free'))

    assert.equal((await call(admin, 'DELETE', `/api/admin/promotions/grants/${a.id}`)).status, 200)
    assert.deepEqual(await account(someone), { id: a.id, plan: 'free', plan_expires_at: null })
    assert.equal((await call(someone, 'GET', '/api/me')).body.plan, 'free')
    assert.equal((await call(admin, 'DELETE', `/api/admin/promotions/grants/${a.id}`)).status, 404)
  })

  it('refuses unknown accounts, bad lengths and plans, and subscribers', async () => {
    const give = body => call(admin, 'POST', '/api/admin/promotions/grants', { plan: 'pro', days: 30, ...body })
    assert.equal((await give({ email: 'nobody@nowhere.test' })).status, 404)
    assert.equal((await give({ email: `${someone}@test.local`, days: 0 })).status, 400)
    assert.equal((await give({ email: `${someone}@test.local`, days: 9999 })).status, 400)
    assert.equal((await give({ email: `${someone}@test.local`, plan: 'free' })).status, 400)
    assert.equal((await give({ email: `${someone}@test.local`, plan: 'gold' })).status, 400)
    assert.equal((await give({ email: `${payer}@test.local` })).status, 409)
  })

  it('makes, lists and turns off promotion codes while billing is on', async () => {
    assert.equal((await call(admin, 'POST', '/api/admin/promotions/codes', { code: 'X1Y', percentOff: 10 })).status, 409)
    Object.assign(process.env, { PARALLAX_BILLING: 'on', STRIPE_SECRET_KEY: 'sk_test_fake' })

    const made = await call(admin, 'POST', '/api/admin/promotions/codes', {
      code: 'launch-50', percentOff: 50, duration: 'repeating', durationMonths: 3, maxRedemptions: 100, firstTimeOnly: true,
    })
    assert.equal(made.status, 201, JSON.stringify(made.body))
    assert.equal(made.body.code, 'LAUNCH-50')
    assert.deepEqual(made.body.coupon, { id: made.body.coupon.id, name: 'LAUNCH-50', percentOff: 50, amountOffCents: null, currency: null, duration: 'repeating', durationMonths: 3 })
    assert.equal(made.body.firstTimeOnly, true)
    assert.equal(made.body.maxRedemptions, 100)

    // A taken code leaves no coupon behind; bad input is refused before Stripe
    const coupons = stripe.coupons.size
    assert.equal((await call(admin, 'POST', '/api/admin/promotions/codes', { code: 'LAUNCH-50', amountOffCents: 500 })).status, 400)
    assert.equal(stripe.coupons.size, coupons)
    for (const body of [
      { code: 'a', percentOff: 10 }, { code: 'OK1', percentOff: 150 }, { code: 'OK1' }, { code: 'OK1', percentOff: 5, amountOffCents: 100 },
      { code: 'OK1', percentOff: 5, duration: 'repeating' }, { code: 'OK1', percentOff: 5, expiresAt: '2001-01-01' },
    ]) assert.equal((await call(admin, 'POST', '/api/admin/promotions/codes', body)).status, 400, JSON.stringify(body))

    const listed = (await call(admin, 'GET', '/api/admin/promotions')).body
    assert.equal(listed.billing, true)
    assert.deepEqual(listed.codes.map(c => [c.code, c.active, c.coupon.percentOff]), [['LAUNCH-50', true, 50]])

    const off = await call(admin, 'PATCH', `/api/admin/promotions/codes/${made.body.id}`, { active: false })
    assert.equal(off.body.active, false)
    assert.equal((await call(admin, 'PATCH', '/api/admin/promotions/codes/not-a-code', { active: false })).status, 400)
  })
})
