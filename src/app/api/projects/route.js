import { prisma } from '@/lib/prisma'
import { withAuth } from '@/lib/auth'
import { isValidUrl } from '@/lib/validate-url'
import { revalidateTag } from 'next/cache.js'
import { getCachedProjects } from '@/lib/project-data'
import { normalizeCapabilities } from '@/lib/project-capabilities'
import { isProjectCategory } from '@/lib/project-categories'

const PROJECT_FIELDS = [
  'name_zh', 'name_en', 'description_zh', 'description_en',
  'tags_zh', 'tags_en', 'deadline_zh', 'deadline_en',
  'link', 'github', 'demo_url', 'demo_qr_url', 'console_url', 'mobile_url', 'pc_url', 'project_type', 'status', 'is_open_source', 'sortOrder',
  'content_en', 'content_zh', 'recent_focus', 'video_url',
  'cover_url', 'cover_width', 'cover_height',
  'category',
]

function pickProjectFields(body) {
  const data = {}
  for (const field of PROJECT_FIELDS) {
    if (!(field in body)) continue
    data[field] = typeof body[field] === 'string' ? body[field].trim() : body[field]
  }
  if (data.link === '#') data.link = ''
  for (const field of ['cover_width', 'cover_height']) {
    if (!(field in data)) continue
    data[field] = data[field] === '' || data[field] === null ? null : Number(data[field])
  }
  return data
}

const CAPABILITY_INCLUDE = {
  capabilities: { orderBy: { sortOrder: 'asc' } },
}

function validateProjectFields(data) {
  if (data.status !== undefined && !['planning', 'in_progress', 'completed'].includes(data.status)) return 'Invalid status'
  if ('category' in data && !isProjectCategory(data.category)) return '无效的作品分类'
  if ('is_open_source' in data && typeof data.is_open_source !== 'boolean') return 'Invalid is_open_source'
  if (data.demo_qr_url && !isValidUrl(data.demo_qr_url) && !data.demo_qr_url.startsWith('/api/archive/files?path=')) {
    return 'Invalid demo_qr_url'
  }
  for (const field of ['link', 'github', 'demo_url', 'console_url', 'mobile_url', 'pc_url', 'video_url']) {
    if (data[field] && !isValidUrl(data[field])) return `Invalid ${field}`
  }
  return null
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (id) {
      const project = await prisma.project.findUnique({
        where: { id: parseInt(id), deleted_at: null },
        include: CAPABILITY_INCLUDE,
      })
      return Response.json(project)
    }

    const projects = await getCachedProjects()
    return Response.json(projects, {
      headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' },
    })
  } catch (error) {
    console.error('projects GET error:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export const POST = withAuth(async (request) => {
  try {
    const body = await request.json()
    const data = pickProjectFields(body)
    const fieldError = validateProjectFields(data)
    if (fieldError) return Response.json({ error: fieldError }, { status: 400 })

    const capabilityResult = normalizeCapabilities(body.capabilities ?? [])
    if (capabilityResult.error) {
      return Response.json({ error: capabilityResult.error }, { status: 400 })
    }

    const project = await prisma.$transaction(tx => tx.project.create({
      data: {
        ...data,
        ...(capabilityResult.data.length > 0
          ? { capabilities: { create: capabilityResult.data } }
          : {}),
      },
      include: CAPABILITY_INCLUDE,
    }))
    revalidateTag('home-page-data', { expire: 0 })
    revalidateTag('projects-data', { expire: 0 })
    return Response.json(project)
  } catch (error) {
    console.error('projects POST error:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
})

export const PUT = withAuth(async (request) => {
  try {
    const body = await request.json()
    const { id } = body
    if (!Number.isInteger(id)) {
      return Response.json({ error: 'Invalid id' }, { status: 400 })
    }
    const data = pickProjectFields(body)
    const fieldError = validateProjectFields(data)
    if (fieldError) return Response.json({ error: fieldError }, { status: 400 })

    const hasCapabilities = Object.prototype.hasOwnProperty.call(body, 'capabilities')
    const capabilityResult = normalizeCapabilities(hasCapabilities ? body.capabilities : undefined)
    if (capabilityResult.error) {
      return Response.json({ error: capabilityResult.error }, { status: 400 })
    }

    const project = await prisma.$transaction(async tx => {
      await tx.project.update({ where: { id }, data })
      if (hasCapabilities) {
        await tx.projectCapability.deleteMany({ where: { projectId: id } })
        if (capabilityResult.data.length > 0) {
          await tx.projectCapability.createMany({
            data: capabilityResult.data.map(capability => ({ ...capability, projectId: id })),
          })
        }
      }
      return tx.project.findUnique({ where: { id }, include: CAPABILITY_INCLUDE })
    })
    revalidateTag('home-page-data', { expire: 0 })
    revalidateTag('projects-data', { expire: 0 })
    return Response.json(project)
  } catch (error) {
    console.error('projects PUT error:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
})

export const DELETE = withAuth(async (request) => {
  try {
    const { searchParams } = new URL(request.url)
    const id = parseInt(searchParams.get('id'))
    if (isNaN(id)) {
      return Response.json({ error: 'Invalid id' }, { status: 400 })
    }
    await prisma.project.update({ where: { id }, data: { deleted_at: new Date() } })
    revalidateTag('home-page-data', { expire: 0 })
    revalidateTag('projects-data', { expire: 0 })
    return Response.json({ success: true })
  } catch (error) {
    console.error('projects DELETE error:', error)
    return Response.json({ error: 'Internal server error' }, { status: 500 })
  }
})
