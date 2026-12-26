import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth'
import { checkRateLimit, rateLimitResponse } from '@/lib/rate-limit'

export async function POST(request) {
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
    return new Response(null, { status: 415 })
  }
  if (Number(request.headers.get('content-length')) > 16384) return new Response(null, { status: 413 })
  if (!checkRateLimit(request, 10, 'inquiries').allowed) return rateLimitResponse(10)
  const data = await request.json().catch(() => null)
  const message = typeof data?.message === 'string' && data.message.trim()
  const contact = typeof data?.contact === 'string' ? data.contact.trim() : ''
  if (!message || message.length > 2000 || contact.length > 150) {
    return Response.json({ error: '请检查留言和联系方式' }, { status: 400 })
  }
  await prisma.inquiry.create({ data: { message, contact: contact || null }, select: { id: true } })
  return Response.json({ success: true }, { status: 201 })
}

export const GET = withAuth(async request => {
  const before = Number(new URL(request.url).searchParams.get('before'))
  const messages = await prisma.inquiry.findMany({
    where: before > 0 && Number.isSafeInteger(before) ? { id: { lt: before } } : {},
    orderBy: { id: 'desc' },
    take: 31,
  })
  return Response.json({ messages: messages.slice(0, 30), more: messages.length > 30 },
    { headers: { 'Cache-Control': 'private, no-store' } })
})
