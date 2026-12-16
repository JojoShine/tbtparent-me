import 'dotenv/config'
import fs from 'node:fs/promises'
import { PrismaClient } from '@prisma/client'
import { minioClient, MINIO_BUCKET } from '../src/lib/minio.js'
import { taskSpriteCapabilities, taskSpriteProjectData } from './task-sprite-data.js'

const prisma = new PrismaClient()
const coverFilename = 'task-sprite-20261205-functions.png'
const objectName = `projects/covers/${coverFilename}`
const coverUrl = `/api/archive/files?path=${encodeURIComponent(`${MINIO_BUCKET}/${objectName}`)}`
const capabilities = taskSpriteCapabilities.map((capability, sortOrder) => ({ ...capability, sortOrder }))

try {
  const existing = await prisma.project.findFirst({
    where: { deleted_at: null, OR: [
      { name_zh: { in: ['Task Sprite', 'task-sprite'] } },
      { name_en: { in: ['Task Sprite', 'task-sprite'] } },
    ] },
  })
  const image = await fs.readFile(new URL(`../public/images/projects/covers/${coverFilename}`, import.meta.url))
  if (image.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') throw new Error('Expected PNG cover')
  const width = image.readUInt32BE(16)
  const height = image.readUInt32BE(20)
  await minioClient.putObject(MINIO_BUCKET, objectName, image, undefined, { 'Content-Type': 'image/png' })
  const cover = { cover_url: coverUrl, cover_width: width, cover_height: height }

  if (existing) {
    const { description_zh, description_en, tags_zh, tags_en, content_zh, content_en, status, deadline_zh, deadline_en } = taskSpriteProjectData
    await prisma.project.update({
      where: { id: existing.id },
      data: {
        description_zh, description_en, tags_zh, tags_en, content_zh, content_en, status, deadline_zh, deadline_en, ...cover,
        capabilities: {
          deleteMany: { title_en: { in: capabilities.map(({ title_en }) => title_en) } },
          create: capabilities,
        },
      },
    })
    console.log(`Task Sprite content, capabilities and cover synchronized (id ${existing.id}).`)
  } else {
    const project = await prisma.$transaction(async tx => {
      const { _max } = await tx.project.aggregate({ where: { deleted_at: null }, _max: { sortOrder: true } })
      return tx.project.create({ data: {
        ...taskSpriteProjectData,
        sortOrder: (_max.sortOrder ?? -1) + 1,
        ...cover,
        capabilities: { create: capabilities },
      } })
    })
    console.log(JSON.stringify({ id: project.id, name: project.name_zh, status: project.status, cover_url: coverUrl, width, height }))
  }
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
} finally {
  await prisma.$disconnect()
}
