'use client'

import { useContext, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowUpRight, Box, Circle, Database, Layers, Monitor, Share2, Shield, Smartphone, Workflow, ZoomIn } from 'lucide-react'
import { getProjectCover, getProjectStatusLabel } from '@/lib/project-showcase'
import { getProductHomePath } from '@/lib/product-home'
import ImageLightbox, { IMAGE_ZOOM_CURSOR } from '@/components/ui/ImageLightbox'
import ProjectOpenSourceBadge from '@/components/ui/ProjectOpenSourceBadge'
import ProjectStatusBadge from '@/components/ui/ProjectStatusBadge'
import { AppIcon, Market, Favorite, Launch } from './MarketUI'

const icons = { box: Box, database: Database, layers: Layers, monitor: Monitor, mobile: Smartphone, shield: Shield, workflow: Workflow }

export default function AppIntro({ app, fromHome = false }) {
  const { zh, lang } = useContext(Market)
  const [previewImage, setPreviewImage] = useState(null)
  const [message, setMessage] = useState('')
  const [features, setFeatures] = useState(false)
  const cover = getProjectCover(app)
  const landing = getProductHomePath(app)
  const alt = app.name + (zh ? ' 项目封面' : ' project cover')
  async function share() {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: app.name, url })
      else {
        await navigator.clipboard.writeText(url)
        setMessage(zh ? '链接已复制' : 'Link copied')
      }
    } catch (error) {
      if (error.name !== 'AbortError') setMessage(url)
    }
  }

  return <section className="am-intro">
    <div className="am-back">
      <Link href={fromHome ? '/' : '/projects'}><ArrowLeft size={20} />
        {fromHome ? (zh ? '返回首页' : 'Back home') : (zh ? '返回应用市场' : 'App Market')}</Link>
      <Favorite app={app} label />
      <button onClick={share}><Share2 size={17} />{zh ? '分享' : 'Share'}</button>
    </div>
    <div role="status">{message}</div>
    <header><AppIcon app={app} />
      <div><h1>{app.name}</h1><p>{app.summary}</p></div>
      <div className="am-buttons"><Launch app={app} large /></div>
    </header>
    {!app.tool && <>
      <div className="am-switch">
        <button aria-pressed={!features} onClick={() => setFeatures(false)}>{zh ? '产品介绍' : 'Overview'}</button>
        {!!app.capabilities.length && <button aria-pressed={features} onClick={() => setFeatures(true)}>{zh ? '功能预览' : 'Features'}</button>}
        {landing && landing !== app.url && <a href={landing} target="_blank" rel="noopener noreferrer">{zh ? '产品主页' : 'Website'}<ArrowUpRight size={15} /></a>}
        {app.github && <a href={app.github} target="_blank" rel="noopener noreferrer">GitHub<ArrowUpRight size={15} /></a>}
      </div>
      <div className={'am-overview' + (features ? ' am-features' : '')}>
        {cover && !features && <button className="am-cover" type="button" style={{ cursor: IMAGE_ZOOM_CURSOR }}
          onClick={() => setPreviewImage({ src: cover.src, alt })}>
          <Image {...cover} alt={alt} sizes="(max-width: 900px) 95vw, 48vw" loading="eager" /><ZoomIn size={32} />
        </button>}
        {!!app.capabilities.length && <div className="am-caps">
          <h2>{zh ? '核心功能' : 'Features'}</h2>
          {app.capabilities.map(cap => {
            const Icon = icons[cap.icon] || Circle
            return <div key={cap.id}><Icon size={30} strokeWidth={1.6} /><div><h3>{cap.title}</h3><p>{cap.description}</p></div></div>
          })}
        </div>}
      </div>
      <div className="am-meta">
        <ProjectStatusBadge status={app.status} lang={lang} />
        <ProjectOpenSourceBadge isOpenSource={app.is_open_source} lang={lang} />
        {app.deadline && app.deadline !== getProjectStatusLabel(app.status, lang) && <span>{app.deadline}</span>}
        {app.tags.map(tag => <span key={tag}>{tag}</span>)}
      </div>
      {app.description !== app.summary && <p>{app.description}</p>}
      <ImageLightbox image={previewImage} onClose={() => setPreviewImage(null)} lang={lang} />
    </>}
  </section>
}
