import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { AdminDashboard, AdminTabs, adminTabs, planChangeSummary, toPlanForm, fromPlanForm, planEditEffects } from './AdminPage'
import { niceTicks } from '../components/AdminCharts'

const MB = 1024 * 1024

function overview(overrides = {}) {
  const now = Date.now()
  return {
    generatedAt: new Date(now).toISOString(),
    accounts: { total: 6, new30d: 2, new7d: 1, byPlan: { free: 5, pro: 1 } },
    guestsActive: 3,
    signupsByWeek: Array.from({ length: 12 }, (_, i) => ({
      weekStart: new Date(now - (11 - i) * 7 * 86400000).toISOString().slice(0, 10),
      signups: i === 11 ? 2 : i % 4,
    })),
    storage: { uploadBytes: 337 * MB, datasetBytes: 2 * MB },
    users: [
      { id: 'u1', email: 'heavy@example.com', name: 'Heavy User', plan: 'free', createdAt: '2026-05-01T00:00:00Z',
        lastActive: new Date(now - 3 * 3600000).toISOString(), presentations: 3,
        storageBytes: 110 * MB, storageLimitBytes: 100 * MB, processingMs: 185000, jobs: 4 },
      { id: 'u2', email: 'near@example.com', name: '', plan: 'free', createdAt: '2026-06-01T00:00:00Z',
        lastActive: null, presentations: 1, storageBytes: 80 * MB, storageLimitBytes: 100 * MB, processingMs: 0, jobs: 0 },
      { id: 'u3', email: 'pro@example.com', name: 'Pro User', plan: 'pro', createdAt: '2026-07-01T00:00:00Z',
        lastActive: new Date(now - 40 * 86400000).toISOString(), presentations: 12,
        storageBytes: 1 * MB, storageLimitBytes: 5 * 1024 * MB, processingMs: 0, jobs: 0 },
    ],
    jobs: {
      byKind: [{ kind: 'video_conversion', jobs: 3, durationMs: 150000 }, { kind: 'powerpoint_import', jobs: 1, durationMs: 35000 }],
      recent: [{ kind: 'video_conversion', durationMs: 42000, bytes: 9 * MB, createdAt: new Date(now - 600000).toISOString(), email: 'heavy@example.com' }],
    },
    system: {
      source: 'container', memoryBytes: 43 * MB, memoryLimitBytes: 4096 * MB, cpuPercent: 1.4, intervalSeconds: 60,
      samples: Array.from({ length: 30 }, (_, i) => ({ t: now - (30 - i) * 60000, cpuPercent: i % 5, memBytes: (40 + i) * MB })),
    },
    ...overrides,
  }
}

describe('niceTicks', () => {
  it('steps up to a clean top value', () => {
    expect(niceTicks(43)).toEqual([0, 20, 40, 60])
    expect(niceTicks(0.4)).toEqual([0, 0.1, 0.2, 0.3, 0.4])
  })

  it('uses whole-number steps for counts', () => {
    expect(niceTicks(7, { integer: true })).toEqual([0, 2, 4, 6, 8])
    expect(niceTicks(3, { integer: true })).toEqual([0, 1, 2, 3])
  })

  it('gives an empty series a 0-1 axis', () => {
    expect(niceTicks(0, { integer: true })).toEqual([0, 1])
  })
})

const render = (tab, data = overview()) => renderToStaticMarkup(<AdminDashboard data={data} tab={tab} />)

describe('AdminDashboard', () => {
  it('shows accounts, sign-ups, storage and the server at a glance', () => {
    const html = render('overview')
    expect(html).toContain('5 free · 1 pro')
    expect(html).toContain('Guest sessions now')
    expect(html).toContain('339 MB')
    expect(html).toContain('of 4.0 GB limit')
    expect(html).toContain('Last 12 weeks · 17 in total')
    // The other tabs' panels aren't drawn
    expect(html).not.toContain('near@example.com')
    expect(html).not.toContain('Processing jobs')
  })

  it('lists accounts with their storage and processing', () => {
    const html = render('accounts')
    expect(html).toContain('Over limit')
    expect(html).toContain('Near limit')
    expect(html).toContain('near@example.com')
    expect(html).toContain('3 min 5 s')
    expect(html).not.toContain('Guest sessions now')
  })

  it('shows the server’s CPU, memory and processing jobs', () => {
    const html = render('server')
    expect(html).toContain('Container CPU')
    expect(html).toContain('Video conversion')
  })

  it('explains what is missing when migrations have not run', () => {
    const data = overview({ jobs: null, guestsActive: null })
    expect(render('server', data)).toContain('Job tracking starts once migration 012 has run')
    expect(render('overview', data)).toContain('Guest mode isn’t set up here')
  })

  it('offers to end guest sessions only while some are active', () => {
    const endAll = guestsActive => render('overview', overview({ guestsActive })).includes('>End all</button>')
    expect(endAll(3)).toBe(true)
    expect(endAll(0)).toBe(false)
    expect(endAll(null)).toBe(false)
  })

  it('says it is collecting before there are two CPU readings', () => {
    const data = overview()
    data.system = { ...data.system, samples: [], cpuPercent: null }
    expect(render('server', data)).toContain('Collecting. Readings are taken every 60 seconds')
  })

  it('lets an admin pick each account’s plan once the server lists the plans', () => {
    const picker = render('accounts', overview({ plans: PLANS }))
    expect(picker).toContain('aria-label="Plan for pro@example.com"')
    expect(picker).toMatch(/<option value="pro" selected="">Pro<\/option>/)
    expect(picker).toContain('<option value="team">Team</option>')
    expect(picker).not.toContain('value="guest"')

    expect(render('accounts')).not.toContain('aria-label="Plan for')
  })

  it('shows Overview for a tab it doesn’t have', () => {
    expect(render('teams')).toContain('Guest sessions now')
    expect(render('no-such-tab')).toContain('Guest sessions now')
  })
})

describe('the admin tabs', () => {
  it('lists the cloud version’s tabs only when the server has plans', () => {
    expect(adminTabs(overview()).map(t => t.id)).toEqual(['overview', 'accounts', 'plugins', 'server'])
    expect(adminTabs(overview({ plans: PLANS })).map(t => t.label))
      .toEqual(['Overview', 'Accounts', 'Teams', 'Plans', 'Analytics', 'Reports', 'Sign-up answers', 'Examples', 'Templates', 'Plugins', 'Server', 'Performance'])
  })

  it('marks the open tab for screen readers and the keyboard', () => {
    const html = renderToStaticMarkup(<AdminTabs tabs={adminTabs(overview({ plans: PLANS }))} active="templates" onChange={() => {}} />)
    expect(html).toContain('role="tablist"')
    expect(html).toMatch(/id="admin-tab-templates" role="tab" type="button" aria-selected="true" aria-controls="admin-panel-templates" tabindex="0"/)
    expect(html).toMatch(/id="admin-tab-examples" role="tab" type="button" aria-selected="false"[^>]*tabindex="-1"/)
  })
})

const plan = (id, name, fields) => ({
  id, name, maxPresentations: null, maxFileBytes: null, stripePriceId: null,
  priceLabel: null, public: false, sortOrder: 0, assignable: id !== 'guest', ...fields,
})
const PLANS = [
  plan('free', 'Free', { storageBytes: 100 * MB, maxPresentations: 3, priceLabel: 'Free', public: true }),
  plan('pro', 'Pro', { storageBytes: 5 * 1024 * MB, stripePriceId: 'price_pro123', priceLabel: '$5/mo', public: true, sortOrder: 1,
    prices: [{ priceId: 'price_pro123', interval: 'month', amountCents: 1000, currency: 'usd' }, { priceId: 'price_proYear1', interval: 'year', amountCents: 9600, currency: 'usd' }] }),
  plan('team', 'Team', { storageBytes: 25 * 1024 * MB, sortOrder: 2, perSeat: true, minSeats: 3,
    prices: [{ priceId: 'price_team123', interval: 'month', amountCents: 1200, currency: 'usd' }] }),
  plan('guest', 'Guest', { storageBytes: 25 * MB, maxPresentations: 1, maxFileBytes: 10 * MB, sortOrder: 3 }),
]

describe('planChangeSummary', () => {
  const [free, pro, team] = PLANS
  const user = { name: 'Near', email: 'near@example.com', plan: 'free', hasSubscription: false }

  it('says what moving to a plan without a limit does', () => {
    const text = planChangeSummary(user, free, pro)
    expect(text).toContain('Move Near from Free to Pro?')
    expect(text).toContain('Storage limit: 5 GB.')
    expect(text).not.toContain('read-only')
  })

  it('says older presentations become read-only when moving to a plan with a limit', () => {
    const text = planChangeSummary({ ...user, plan: 'pro' }, pro, free)
    expect(text).toContain('Storage limit: 100 MB.')
    expect(text).toContain('They can edit their 3 newest presentations; older ones become read-only.')
  })

  it('warns about Stripe', () => {
    const text = planChangeSummary({ ...user, plan: 'pro', hasSubscription: true }, pro, team)
    expect(text).not.toContain('read-only')
    expect(text).toContain('They pay through Stripe')
  })
})

describe('plan editor', () => {
  const [free, pro] = PLANS

  it('round-trips a plan through the form', () => {
    const form = toPlanForm(free)
    expect(form).toMatchObject({ storage: '100', storageUnit: 'MB', maxPresentations: '3', maxFileMB: '', stripePriceId: '' })
    expect(form.expirationDays).toBeUndefined()
    expect(toPlanForm(pro)).toMatchObject({ storage: '5', storageUnit: 'GB', maxPresentations: '' })
    const back = fromPlanForm(form)
    expect(back).toMatchObject({ id: 'free', storageBytes: 100 * MB, maxPresentations: 3, maxFileBytes: null, stripePriceId: null })
    expect(back.expirationDays).toBeUndefined()
    expect(fromPlanForm({ ...form, storage: '1.5', storageUnit: 'GB', maxFileMB: '50' })).toMatchObject({ storageBytes: 1536 * MB, maxFileBytes: 50 * MB })
    // Live datasets: how many, and how often they may refresh
    expect(toPlanForm({ ...free, liveDatasets: 1, minRefresh: 'daily' })).toMatchObject({ liveDatasets: '1', minRefresh: 'daily' })
    expect(fromPlanForm({ ...form, liveDatasets: '25', minRefresh: 'hourly' })).toMatchObject({ liveDatasets: 25, minRefresh: 'hourly' })
    expect(fromPlanForm({ ...form, liveDatasets: '' })).toMatchObject({ liveDatasets: 0 })
    // Translations: languages per presentation, blank for unlimited
    expect(toPlanForm({ ...free, maxTranslations: 1 })).toMatchObject({ maxTranslations: '1' })
    expect(toPlanForm({ ...pro, maxTranslations: null })).toMatchObject({ maxTranslations: '' })
    expect(fromPlanForm({ ...form, maxTranslations: '3' })).toMatchObject({ maxTranslations: 3 })
    expect(fromPlanForm({ ...form, maxTranslations: '' })).toMatchObject({ maxTranslations: null })
    expect(toPlanForm({ ...free, maxCollaborators: 1 })).toMatchObject({ maxCollaborators: '1' })
    expect(fromPlanForm({ ...form, maxCollaborators: '' })).toMatchObject({ maxCollaborators: null })
    expect(fromPlanForm({ ...form, maxCollaborators: '4' })).toMatchObject({ maxCollaborators: 4 })
    expect(planEditEffects({ ...free, maxTranslations: null }, { ...free, maxTranslations: 1 }, 2).join(' ')).toMatch(/more than 1 language keep them/)
  })

  it('warns about what a save does to accounts on the plan', () => {
    expect(planEditEffects(free, { ...free, storageBytes: 50 * MB, maxPresentations: 2 }, 1)).toEqual([
      'Accounts on it storing more than 50 MB can’t upload until they free space.',
      'Accounts on it with more than 2 presentations can’t make more, and can edit only their 2 newest; older ones become read-only.',
    ])
    expect(planEditEffects(pro, { ...pro, stripePriceId: 'price_new123' }, 0)[0]).toContain('Existing subscribers stay on the old price')
    expect(planEditEffects(free, { ...free, name: 'Starter' }, 9)).toEqual([])
  })

  it('shows a card per plan, with delete only for plans that can go', () => {
    const html = render('plans', overview({ plans: PLANS }))
    expect(html).toMatch(/<h2 style="[^"]*">Plans<\/h2>/)
    expect(html).toContain('Billing is switched off')
    expect(html).toContain('5 accounts')
    expect(html).toContain('Monthly: $10 a month')
    expect(html).toContain('Yearly: $96 a year')
    expect(html).toContain('price_proYear1')
    expect(html).toContain('Sold to teams by the seat, at least 3')
    expect(html).toContain('Monthly: $12 a seat a month')
    expect(html).toContain('Guest mode')
    expect(html).toContain('Files up to 10 MB each')
    // Free and guest can't be deleted; pro has an account, so its Delete is disabled
    expect(html.match(/>Delete<\/button>/g)).toHaveLength(2)
    expect(html).toContain('disabled="" title="Move its accounts to another plan first"')
  })
})
