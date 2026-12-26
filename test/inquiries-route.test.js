import assert from 'node:assert/strict'
import { mock, test } from 'node:test'
import { createAdminToken } from '../src/lib/auth.js'

let saved
let allowed = true
mock.module(new URL('../src/lib/prisma.js', import.meta.url).href, {
  namedExports: { prisma: { inquiry: {
    async create({ data }) { saved = data },
    async findMany() { return [saved] },
  } } },
})
mock.module(new URL('../src/lib/rate-limit.js', import.meta.url).href, {
  namedExports: {
    checkRateLimit: () => ({ allowed }),
    rateLimitResponse: () => new Response(null, { status: 429 }),
  },
})
const { GET, POST } = await import('../src/app/api/inquiries/route.js')
const url = 'http://localhost/api/inquiries'
function submit(message, contact) {
  return POST(new Request(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, contact }),
  }))
}

test('inquiries reject empty, oversized and rate-limited submissions', async () => {
  assert.equal((await submit('   ')).status, 400)
  assert.equal((await submit('a'.repeat(2001))).status, 400)
  assert.equal((await submit('help', 'x'.repeat(151))).status, 400)
  allowed = false
  assert.equal((await submit('hello')).status, 429)
  allowed = true
  assert.equal(saved, undefined)
})

test('inquiries allow anonymous notes and keep contact details private', async () => {
  await submit(' 想做预约系统 ')
  assert.deepEqual(saved, { message: '想做预约系统', contact: null })
  const response = await submit(' 咨询 ', ' a@example.org ')
  assert.equal(response.status, 201)
  assert.deepEqual(await response.json(), { success: true })
  assert.equal((await GET(new Request(url))).status, 401)
  process.env.ADMIN_SECRET = 'test-inquiries-only'
  const token = createAdminToken(process.env.ADMIN_SECRET)
  const inbox = await GET(new Request(url, { headers: { Authorization: 'Bearer ' + token } }))
  assert.equal(inbox.headers.get('Cache-Control'), 'private, no-store')
  assert.deepEqual(await inbox.json(), { messages: [{ message: '咨询', contact: 'a@example.org' }], more: false })
})
