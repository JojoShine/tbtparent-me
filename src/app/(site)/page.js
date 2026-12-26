import { connection } from 'next/server'
import HomeClient from '@/components/home/HomeClient'
import { getCachedProjects } from '@/lib/project-data'
import { marketApps } from '@/lib/app-market'

export default async function HomePage() {
  await connection()
  const apps = marketApps(await getCachedProjects(), 'zh')
  const featured = ['pet-service', 'haian-tour', 'wisp']
    .map(slug => apps.find(app => app.slug === slug && app.url))
    .filter(Boolean)
    .map(({ key, slug, mobile_url, demo_qr_url, url }) => ({ key, slug, mobile_url, demo_qr_url, url }))

  return <HomeClient count={apps.length} featured={featured} />
}
