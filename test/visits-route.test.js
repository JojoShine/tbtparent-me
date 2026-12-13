import assert from 'node:assert/strict'
import { visitOrigin } from '../src/lib/visit-origin.js'
import { mock, test } from 'node:test'

const prismaModule = new URL('../src/lib/prisma.js', import.meta.url).href
let count = 0
let fail = false
let queriedDate
const views = []

mock.module(prismaModule, {
  namedExports: {
    prisma: {
      siteVisit: {
        async findUnique({ where }) {
          if (fail) throw new Error('Database unavailable')
          queriedDate = where.date
          return count ? { count } : null
        },
        async aggregate() { return { _sum: { count } } },
        async upsert() {
          count += 1
          return { count }
        },
      },
      pageView: {
        async create({ data }) { views.push(data); return { id: crypto.randomUUID() } },
      },
      visitor: new Proxy({}, {
        get() { throw new Error('visitor rows must not be used') },
      }),
      async $transaction(callback) { return callback(this) },
    },
  },
})

process.env.NODE_ENV = 'production'
process.env.VISIT_TRACKING = 'true'

async function visit(init = {}) {
  const headers = new Headers({
    host: 'tbtparent.me', 'user-agent': 'Mozilla/5.0', 'x-real-ip': '192.0.2.1', ...init.headers,
  })
  const proof = await visitOrigin(headers)
  headers.set('cookie', 'visit_origin=' + encodeURIComponent(proof) + '; ' + (headers.get('cookie') || ''))
  return POST(new Request('https://tbtparent.me/api/visits', { ...init, method: 'POST', headers }))
}

const previousSecret = process.env.ADMIN_SECRET
process.env.ADMIN_SECRET = 'test-admin-secret'
const { GET, POST } = await import('../src/app/api/visits/route.js')

test.after(() => {
  if (previousSecret === undefined) delete process.env.ADMIN_SECRET
  else process.env.ADMIN_SECRET = previousSecret
})

test.beforeEach(() => { views.length = 0; count = 0; fail = false; queriedDate = undefined })

test('visit identity is server-issued and repeat requests are idempotent', async () => {
  const first = await visit({
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ visitorId: 'attacker-controlled' }),
  })
  const firstBody = await first.json()
  const cookie = first.headers.get('set-cookie')

  assert.equal(firstBody.todayPosition, 1)
  assert.match(cookie, /^visitor_session=/)
  assert.match(cookie, /HttpOnly/i)

  const second = await visit({
    method: 'POST',
    headers: { Cookie: cookie.split(';')[0] },
  })
  const secondBody = await second.json()

  assert.equal(secondBody.todayPosition, 1)
  assert.equal(secondBody.todayCount, 1)
  assert.equal(count, 1)
})


test('GET uses the new Beijing date immediately after midnight', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-11-08T00:01:00+08:00') })
  const response = await GET()
  assert.equal(response.status, 200)
  assert.equal(queriedDate, '2026-11-08')
  assert.match(response.headers.get('cache-control'), /no-store/)
})

test('POST changes visitor day at Beijing midnight, not at 08:00', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-11-07T23:59:00+08:00') })
  const first = await visit({ method: 'POST' })
  const cookie = first.headers.get('set-cookie').split(';')[0]
  t.mock.timers.setTime(new Date('2026-11-08T00:01:00+08:00').getTime())
  const nextDay = await visit({
    method: 'POST', headers: { Cookie: cookie },
  })
  assert.equal((await nextDay.json()).isNewVisitor, true)
  assert.equal(queriedDate, '2026-11-08')
  const newToken = nextDay.headers.get('set-cookie').split(';')[0]
  const repeated = await visit({
    method: 'POST', headers: { Cookie: newToken },
  })
  assert.equal((await repeated.json()).isNewVisitor, false)
  assert.equal(count, 2)
})

for (const method of ['GET', 'POST']) {
  test(`${method} reports an outage rather than fabricated zero counts`, async (t) => {
    fail = true
    t.mock.method(console, 'error', () => {})
    const response = method === 'GET' ? await GET() : await visit({ method: 'POST' })
    assert.equal(response.status, 503)
    const data = await response.json()
    assert.ok(data.error)
    assert.equal(data.todayCount, undefined)
    assert.match(response.headers.get('cache-control'), /no-store/)
  })
}

test('local builds do not write analytics even in production mode', async () => {
  await visit({ headers: { host: 'localhost:3498' } })
  process.env.VISIT_TRACKING = 'false'
  try { await visit() } finally { process.env.VISIT_TRACKING = 'true' }
  assert.equal(views.length, 0)
  assert.equal(count, 0)
})

test('automation, crawlers, and internal traffic are separated without changing totals', async () => {
  for (const headers of [{ 'user-agent': 'HeadlessChrome/158' }, { 'user-agent': 'Googlebot/2.1' },
    { 'x-automation': '1' }, { 'x-internal': '1' }]) {
    const response = await visit({ headers })
    assert.equal(response.headers.get('set-cookie'), null)
    assert.equal((await response.json()).isNewVisitor, false)
  }
  assert.deepEqual(views.map(v => v.kind), ['bot', 'bot', 'bot', 'internal'])
  assert.equal(count, 0)
})

test('a rotating network between HTML and registration does not count as a visitor', async () => {
  const headers = new Headers({ host: 'tbtparent.me', 'x-real-ip': '192.0.2.1', 'user-agent': 'Mozilla' })
  headers.set('cookie', 'visit_origin=' + await visitOrigin(headers))
  headers.set('x-real-ip', '192.0.2.2')
  await POST(new Request('https://tbtparent.me/api/visits', { method: 'POST', headers }))
  assert.equal(count, 0)
  assert.equal(views[0].kind, 'bot')
})

test('analytics store just the page, app key and referral domain', async () => {
  await visit({ headers: { referer: 'https://tbtparent.me/projects?open=2&private=1', 'x-source': 'example.org' } })
  assert.deepEqual(views[0], { kind: 'visitor', source: 'example.org', path: '/projects?open=2', date: queriedDate })
})
