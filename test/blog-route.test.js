import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import { mock, test } from 'node:test'

const prismaModule = new URL('../src/lib/prisma.js', import.meta.url).href
const nextCacheModule = new URL('../node_modules/next/cache.js', import.meta.url).href
const calls = []

mock.module(nextCacheModule, {
  namedExports: {
    revalidateTag() {},
    unstable_cache(fn) { return fn },
  },
})

mock.module(prismaModule, {
  namedExports: {
    prisma: {
      blog: {
        async create({ data }) {
          calls.push(['create', data])
          return data
        },
        async findFirst(args) {
          calls.push(['findFirst', args])
          if (args.where.status) return null
          return { id: 1, slug: 'draft-post', status: 'draft' }
        },
        async findMany(args) {
          calls.push(['findMany', args])
          return []
        },
        async count(args) {
          calls.push(['count', args])
          return 0
        },
      },
    },
  },
})

function createJwt(secret) {
  const now = Math.floor(Date.now() / 1000)
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url')
  const payload = Buffer.from(JSON.stringify({ sub: 'admin', iat: now, exp: now + 60 })).toString('base64url')
  const signature = crypto.createHmac('sha256', secret).update(`${header}.${payload}`).digest('base64url')
  return `${header}.${payload}.${signature}`
}

const previousSecret = process.env.ADMIN_SECRET
process.env.ADMIN_SECRET = 'test-admin-secret'
const { GET, POST } = await import('../src/app/api/blog/route.js')

test.after(() => {
  if (previousSecret === undefined) delete process.env.ADMIN_SECRET
  else process.env.ADMIN_SECRET = previousSecret
})

test.beforeEach(() => { calls.length = 0 })

test('only explicitly published essays contribute to public lists, tags and counts', async () => {
  const response = await GET(new Request('http://localhost/api/blog?status=published'))
  assert.equal(response.status, 200)
  assert.equal(calls.length, 3)
  for (const [, args] of calls) {
    assert.deepEqual(args.where, { status: 'essay_published', deleted_at: null })
  }
})

test('public detail excludes drafts and previously hidden blog posts', async () => {
  const response = await GET(new Request('http://localhost/api/blog?slug=draft-post'))
  assert.equal(response.status, 404)
  assert.deepEqual(calls[0][1].where, { slug: 'draft-post', status: 'essay_published', deleted_at: null })
})

test('authenticated admin blog list can query drafts', async () => {
  await GET(new Request('http://localhost/api/blog?status=draft', {
    headers: { Authorization: `Bearer ${createJwt(process.env.ADMIN_SECRET)}` },
  }))

  const countCall = calls.find(([method]) => method === 'count')
  assert.deepEqual(countCall[1].where, {
    status: 'draft',
    deleted_at: null,
  })
})

test('authenticated admin can still load retained blog content', async () => {
  const response = await GET(new Request('http://localhost/api/blog?slug=draft-post', {
    headers: { Authorization: `Bearer ${createJwt(process.env.ADMIN_SECRET)}` },
  }))
  assert.equal(response.status, 200)
  assert.equal((await response.json()).slug, 'draft-post')
})

test('essays can be saved without a manual slug and only publishing sets the date', async () => {
  for (const status of ['draft', 'essay_published']) {
    const response = await POST(new Request('http://localhost/api/blog', {
      method: 'POST',
      headers: { Authorization: `Bearer ${createJwt(process.env.ADMIN_SECRET)}` },
      body: JSON.stringify({ title_zh: '阶段回顾', content_zh: '正文', slug: '', status }),
    }))
    assert.equal(response.status, 200)
    const saved = await response.json()
    assert.match(saved.slug, /^note-[a-f0-9-]+$/)
    assert.equal(Boolean(saved.published_at), status === 'essay_published')
  }
  assert.notEqual(calls[0][1].slug, calls[1][1].slug)
})
