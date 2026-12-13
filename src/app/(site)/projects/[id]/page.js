'use client'

import { useContext, useEffect, useState } from 'react'
import { redirect, useParams, useSearchParams } from 'next/navigation'
import AppIntro from '@/components/projects/AppIntro'
import { Market } from '@/components/projects/MarketUI'
import { shouldShowProjectVideo } from '@/lib/project-showcase'

export default function ProjectDetailPage() {
  const { apps, collectionKey, zh } = useContext(Market)
  const { id } = useParams()
  const fromHome = useSearchParams().get('from') === 'home'
  const app = apps.find(item => item.key === id)
  const [desktop, setDesktop] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(min-width: 768px)')
    const update = () => setDesktop(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  if (id === collectionKey) redirect('/projects?group=mobile')
  if (!app) return <p className="p-12 text-center">{zh ? '未找到应用' : 'App not found'}</p>
  return <>
    <AppIntro app={app} fromHome={fromHome} />
    {desktop && shouldShowProjectVideo(app) && (
      <video className="w-full rounded-lg" src={app.video_url} controls muted playsInline preload="metadata" />
    )}
  </>
}
