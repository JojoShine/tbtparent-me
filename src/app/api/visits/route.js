import crypto from 'crypto'
import { trackingEnabled } from '@/lib/visit-origin'
import { pageInfo, trafficKind, visitDate } from '@/lib/traffic'
import { prisma } from '@/lib/prisma'

const COOKIE_NAME = 'visitor_session'
const MAX_DAILY_VISITS = 10000

function sign(value) {
  return crypto.createHmac('sha256', process.env.ADMIN_SECRET || '').update(`visitor:${value}`).digest('base64url')
}

function createVisitorToken(date, position) {
  const payload = Buffer.from(JSON.stringify({ id: crypto.randomUUID(), date, position })).toString('base64url')
  return `${payload}.${sign(payload)}`
}

function readVisitorToken(request) {
  const cookie = request.headers.get('cookie') || ''
  const raw = cookie.split(';').map(value => value.trim()).find(value => value.startsWith(`${COOKIE_NAME}=`))
  const token = raw?.slice(COOKIE_NAME.length + 1)
  if (!token || !process.env.ADMIN_SECRET) return null
  const [payload, signature] = token.split('.')
  if (!payload || !signature) return null
  const expected = sign(payload)
  const actualBuffer = Buffer.from(signature)
  const expectedBuffer = Buffer.from(expected)
  if (actualBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(actualBuffer, expectedBuffer)) return null
  try {
    const value = JSON.parse(Buffer.from(payload, 'base64url').toString())
    return typeof value.id === 'string' && typeof value.date === 'string' && Number.isInteger(value.position)
      ? value
      : null
  } catch {
    return null
  }
}

function json(data, init = {}) {
  return Response.json(data, {
    ...init,
    headers: { ...init.headers, 'Cache-Control': 'no-store' },
  })
}

// GET - 获取今日访客数和总数
export async function GET() {
  try {
    const today = visitDate()
    const [todayVisit, totalResult] = await Promise.all([
      prisma.siteVisit.findUnique({ where: { date: today } }),
      prisma.siteVisit.aggregate({ _sum: { count: true } }),
    ])
    return json({
      todayCount: todayVisit?.count || 0,
      todayPosition: 0,
      total: totalResult._sum.count || 0,
    })
  } catch (error) {
    console.error('Failed to get visit stats:', error)
    return json({ error: 'Visit statistics unavailable' }, { status: 503 })
  }
}

export async function POST(request) {
  if (!trackingEnabled(request.headers)) return GET()
  try {
    const date = visitDate()
    const visitor = readVisitorToken(request)
    const returning = visitor?.date === date
    const kind = await trafficKind(request.headers, returning)
    const isNewVisitor = kind === 'visitor' && !returning
    const result = await prisma.$transaction(async tx => {
      const current = await tx.siteVisit.findUnique({ where: { date } })
      let count = current?.count || 0
      if (isNewVisitor) {
        if (count >= MAX_DAILY_VISITS) return null
        const updated = await tx.siteVisit.upsert({
          where: { date }, update: { count: { increment: 1 } }, create: { date, count: 1 },
        })
        count = updated.count
      }
      const view = await tx.pageView.create({ data: { date, kind, ...pageInfo(request.headers) } })
      const total = await tx.siteVisit.aggregate({ _sum: { count: true } })
      return {
        todayCount: count, todayPosition: isNewVisitor ? count : returning ? visitor.position : 0,
        total: total._sum.count || 0, isNewVisitor, viewId: kind === 'visitor' ? view.id : null,
      }
    })
    if (!result) return json({ error: 'Visit limit reached' }, { status: 429 })
    const response = json(result)
    if (isNewVisitor) response.headers.append('Set-Cookie', [
      `${COOKIE_NAME}=${createVisitorToken(date, result.todayPosition)}`,
      'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=31536000', 'Secure',
    ].join('; '))
    return response
  } catch (error) {
    console.error('Failed to record visit:', error)
    return json({ error: 'Visit statistics unavailable' }, { status: 503 })
  }
}

export async function PATCH(request) {
  if (!trackingEnabled(request.headers)) return new Response(null, { status: 204 })
  const { viewId, activeMs } = await request.json().catch(() => null) || {}
  if (!readVisitorToken(request) || typeof viewId !== 'string' || viewId.length !== 36 ||
    !Number.isInteger(activeMs) || activeMs < 0 || activeMs > 86400000) {
    return json({ error: 'Invalid duration' }, { status: 400 })
  }
  await prisma.pageView.updateMany({
    where: { id: viewId, kind: 'visitor', OR: [{ activeMs: null }, { activeMs: { lt: activeMs } }] },
    data: { activeMs },
  })
  return new Response(null, { status: 204 })
}
