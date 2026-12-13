'use client'

import { useContext, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, ArrowRight, ChevronRight, LayoutGrid, List, Search, Zap } from 'lucide-react'
import { featured, selectApps } from '@/lib/app-market'
import { getProjectYear } from '@/lib/project-showcase'
import ProjectYearFilter from './ProjectYearFilter'
import { AppIcon, Favorite, Launch, Market } from './MarketUI'
import AppIntro from './AppIntro'

function Card({ app }) {
  const { zh } = useContext(Market)
  return <article className="am-card">
    <AppIcon app={app} />
    <div className="am-copy">
      <h3><Link href={app.detail} prefetch={false}>{app.name}</Link></h3>
      <p>{app.summary}</p>
    </div>
    <Favorite app={app} />
    <div className="am-buttons">
      <Launch app={app} />
      <Link className={'am-more' + (app.url || app.mobileQrUrl ? ' am-wide' : '')} prefetch={false} href={app.detail}>
        {zh ? '查看详情' : 'Details'}<ChevronRight size={14} />
      </Link>
    </div>
  </article>
}

function Spotlight() {
  const { apps, zh } = useContext(Market)
  const [index, setIndex] = useState(0)
  const slides = ['qingwen','app-portfolio','flowcraft'].map(slug => apps.find(app => app.slug === slug && app.url)).filter(Boolean)
  if (!slides.length) return null
  const app = slides[index % slides.length]
  const survey = app.slug === 'qingwen'
  return <section className={'am-banner am-' + app.slug} aria-label={zh ? '编辑推荐' : 'Featured'}>
    {survey ? <Image src="/images/projects/qingwen/market.png" fill sizes="(max-width: 900px) 100vw, 80vw" loading="eager" alt="" />
      : <AppIcon app={app} />}
    <div className="am-banner-copy">
      <small>{zh ? '编辑推荐' : 'Featured'}</small>
      <h2>{app.name}</h2>
      <p>{survey ? (zh ? '从创建问卷到收集反馈' : 'From surveys to feedback') : app.summary}</p>
      <div className="am-buttons"><Launch large app={app} /><Link href={app.detail}>{zh ? '查看详情' : 'Details'}<ChevronRight size={16} /></Link></div>
    </div>
    {slides.length > 1 && <div className="am-arrows">
      <button aria-label={zh ? '上一项' : 'Previous'} onClick={() => setIndex((index + slides.length - 1) % slides.length)}><ArrowLeft size={16} /></button>
      <button aria-label={zh ? '下一项' : 'Next'} onClick={() => setIndex((index + 1) % slides.length)}><ArrowRight size={16} /></button>
    </div>}
  </section>
}

export default function MarketCatalog() {
  const { apps, group, groups, filters, favorites, recent, lang, zh } = useContext(Market)
  const info = useSearchParams().get('info')
  const tool = apps.find(app => app.tool && app.tool === info)
  const [query, setQuery] = useState('')
  const [year, setYear] = useState('')
  const [layout, setLayout] = useState('')
  const [searching, setSearching] = useState(false)
  const input = useRef(null)
  const title = groups.find(g => g.id === group)?.title || filters.find(f => f.id === group)?.[lang] || groups[0].title
  const years = [...new Set(apps.map(getProjectYear).filter(Boolean))].sort((a,b) => b-a)
  const results = selectApps(apps, group, query, group === 'recent' ? recent : favorites, year)
  const home = group === 'all' && !query.trim() && !year
  const popular = home ? featured.map(slug => results.find(app => app.slug === slug)).filter(Boolean) : []
  const rest = results.filter(app => !popular.includes(app))

  useEffect(() => {
    const shortcut = event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && input.current?.closest('.am-shell:not([hidden])')) {
        event.preventDefault()
        setSearching(true)
        requestAnimationFrame(() => input.current?.focus())
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])

  if (tool) return <AppIntro app={tool} />
  const toggleView = <div className="am-toggle">
    <button aria-label={zh ? '网格视图' : 'Grid'} aria-pressed={layout === 'grid'} onClick={() => setLayout('grid')}><LayoutGrid size={18} /></button>
    <button aria-label={zh ? '列表视图' : 'List'} aria-pressed={layout === 'list'} onClick={() => setLayout('list')}><List size={18} /></button>
  </div>
  return <div className={'am-catalog am-' + layout}>
    <header className="am-heading">
      <h1 className="am-wide">{title}</h1><h1 className="am-small">{zh ? '应用市场' : 'App Market'}</h1>
      <button className="am-small" aria-label={zh ? '搜索' : 'Search'} onClick={() => {
        setSearching(!searching)
        if (searching) { setQuery(''); setYear('') }
        else requestAnimationFrame(() => input.current?.focus())
      }}><Search /></button>
      <div className="am-small">{toggleView}</div>
      <div className={'am-search' + (searching ? ' is-open' : '')}>
        <label><Search size={18} /><input type="search" ref={input} value={query} onChange={e => setQuery(e.target.value)}
          placeholder={zh ? '搜索应用或功能' : 'Search apps or features'} /><kbd>⌘ K</kbd></label>
        <ProjectYearFilter years={years} value={year} onChange={setYear} lang={lang} />
      </div>
    </header>
    {home && <Spotlight />}
    <div className="am-section">
      <h2>{home && <Zap size={23} />}{home ? (zh ? '常用应用' : 'Popular apps') : (query || year ? (zh ? '搜索与筛选' : 'Results') : title)}</h2>
      {!home && <span role="status">{results.length}</span>}
      <div className="am-wide">{toggleView}</div>
    </div>
    {popular.length > 0 && <div className="am-cards">{popular.map(app => <Card key={app.key} app={app} />)}</div>}
    {home && rest.length > 0 && <div className="am-section"><h2>{zh ? '更多应用' : 'More apps'}</h2></div>}
    <div className="am-cards">{rest.map(app => <Card key={app.key} app={app} />)}</div>
    {!results.length && <p className="am-empty">{zh ? '暂无符合条件的应用' : 'No matching apps'}</p>}
  </div>
}
