import { withAuth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { visitDate } from '@/lib/traffic'

export const GET = withAuth(async request => {
  const date = new URL(request.url).searchParams.get('date') || visitDate()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return Response.json({ error: '日期不正确' }, { status: 400 })
  const where = { date, kind: 'visitor' }
  const [daily, kinds, pages, sources] = await Promise.all([
    prisma.siteVisit.findUnique({ where: { date } }),
    prisma.pageView.groupBy({ by: ['kind'], where: { date }, _count: true }),
    prisma.pageView.groupBy({
      by: ['path'], where, _count: { _all: true, activeMs: true }, _avg: { activeMs: true },
      orderBy: { _count: { path: 'desc' } }, take: 30,
    }),
    prisma.pageView.groupBy({
      by: ['source'], where, _count: true, orderBy: { _count: { source: 'desc' } }, take: 20,
    }),
  ])
  return Response.json({
    date, visitors: daily?.count ?? 0, counts: Object.fromEntries(kinds.map(row => [row.kind, row._count])),
    pages, sources,
  }, { headers: { 'Cache-Control': 'private, no-store' } })
})
