import { connection } from 'next/server'
import ProjectsClient from '@/components/projects/ProjectsClient'
import { getCachedProjects } from '@/lib/project-data'
import '@/components/projects/market.css'

export default async function MarketLayout({ children }) {
  await connection()
  const projects = await getCachedProjects()
  return <ProjectsClient projects={projects}>{children}</ProjectsClient>
}
