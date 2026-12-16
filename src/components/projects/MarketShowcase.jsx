'use client'

import { useContext, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, Box, ChevronLeft, ChevronRight, Monitor, Pause, Play, ScanLine, Smartphone } from 'lucide-react'
import { AppIcon, Favorite, Market, QRImage } from './MarketUI'

const previews = new Set([
  'library', 'quiz', 'green-points', 'coupon', 'enrollment', 'policy-match',
  'city-coupon', 'home-service', 'mahjong', 'smart-community', 'first-aid', 'rental',
])

function PreviewLink({ app, children }) {
  const { record } = useContext(Market)
  return <Link href={'/projects?open=' + app.key} prefetch={false} onClick={() => record(app.key)}>{children}</Link>
}

function AppRow({ app, mobile }) {
  const { zh, record, scan } = useContext(Market)
  const url = mobile ? app.mobileUrl : app.pcUrl || app.url
  const npm = url.startsWith('https://www.npmjs.com/package/')
  return <article className="am-row">
    <AppIcon app={app} />
    <div className="am-copy">
      <h3><Link prefetch={false} href={app.detail}>{app.name}</Link></h3>
      <p title={app.summary}>{app.summary}</p>
    </div>
    <Favorite app={app} />
    {!mobile && app.mobileQrUrl && !app.mobileUrl && <button aria-label={zh ? '扫码体验' : 'Scan QR'} onClick={() => scan(app)}><ScanLine size={18} /></button>}
    {mobile && app.mode === 'phone' && <div className="am-wide"><PreviewLink app={app}>{zh ? '电脑预览' : 'Preview'}</PreviewLink></div>}
    {mobile && <button className="am-code am-wide" onClick={() => scan(app)}><QRImage app={app} /></button>}
    {url ? <a className={'am-visit' + (mobile ? ' am-small' : '')} href={url} target="_blank" rel="noopener noreferrer" onClick={() => record(app.key)}>
      {npm ? (zh ? '查看 npm' : 'npm') : (zh ? '打开' : 'Open')}<ArrowUpRight size={16} />
    </a> : mobile ? <button className="am-small am-visit" onClick={() => scan(app)}>{zh ? '扫码' : 'QR'}</button>
      : <Link className="am-visit" href={app.detail}>{zh ? '详情' : 'Details'}</Link>}
  </article>
}

function Showcase({ app, items, choose, setHover }) {
  const { zh, scan } = useContext(Market)
  const visual = previews.has(app.slug)
    ? <Image key={app.key} className="am-shot" loading="eager" unoptimized src={'/images/projects/previews/' + app.slug + '.jpg'} width={390} height={844}
        alt={app.name + (zh ? '首页' : ' home screen')} />
    : <AppIcon app={app} />
  return <div className="am-stage" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
    <div className="am-shelf">
      {app.mode === 'phone' ? <PreviewLink app={app}>{visual}</PreviewLink> : visual}
      <div className="am-info">
        <h3><Link prefetch={false} href={app.detail}>{app.name}</Link></h3>
        <p>{app.summary}</p>
        <button className="am-code" onClick={() => { choose(app); scan(app) }}>
          <QRImage key={app.key} app={app} />
          <span><ScanLine size={18} />{zh ? '手机扫码体验' : 'Scan on your phone'}</span>
        </button>
        <div className="am-preview-actions">
          {app.mode === 'phone' && <PreviewLink app={app}>{zh ? '电脑预览' : 'Preview'}<ChevronRight size={15} /></PreviewLink>}
          <Favorite app={app} />
        </div>
      </div>
    </div>
    <div className="am-strip">
      {items.map(item => <button key={item.key} title={item.name} aria-pressed={item.key === app.key} onClick={() => choose(item)}>
        <AppIcon app={item} /><span>{zh ? item.name.replace('消费券-专项场景', '专项消费券').replace('消费券-通用场景', '通用消费券') : item.name}</span>
      </button>)}
    </div>
  </div>
}

export default function MarketSection({ apps, device, split }) {
  const { zh } = useContext(Market)
  const mobile = device === 'mobile'
  const section = useRef(null)
  const [index, setIndex] = useState(() => mobile && split ? Math.max(0, apps.findIndex(a => a.slug === 'quiz')) : 0)
  const [paused, setPaused] = useState(false)
  const [hover, setHover] = useState(false)
  const [visible, setVisible] = useState(false)
  const size = mobile ? 6 : 7
  const pages = Math.ceil(apps.length / size)
  const page = Math.floor(index / size)
  const items = apps.slice(page * size, (page + 1) * size)
  const carousel = mobile && split && apps.length > 1

  useEffect(() => {
    if (!carousel) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updateMotion = () => setPaused(motion.matches)
    updateMotion()
    motion.addEventListener('change', updateMotion)
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(section.current)
    return () => {
      motion.removeEventListener('change', updateMotion)
      observer.disconnect()
    }
  }, [carousel])

  useEffect(() => {
    if (!carousel || !visible || paused || hover) return
    const timer = setInterval(() => {
      if (!document.hidden && !section.current.querySelector('.am-stage:focus-within')) setIndex(n => (n + 1) % apps.length)
    }, 8000)
    return () => clearInterval(timer)
  }, [apps.length, carousel, visible, paused, hover])

  function select(next) {
    setIndex(next)
    if (carousel) setPaused(true)
  }
  const label = mobile ? (zh ? '移动应用' : 'Mobile apps') : device === 'desktop' ? (zh ? '电脑系统' : 'Desktop') : (zh ? '其他项目' : 'Other projects')
  const Icon = mobile ? Smartphone : device === 'desktop' ? Monitor : Box
  const pauseLabel = paused ? (zh ? '继续轮播' : 'Resume rotation') : (zh ? '暂停轮播' : 'Pause rotation')
  return <section ref={section} aria-label={label} className={'am-group am-' + device}>
    <div className="am-section">
      <h2><Icon size={21} />{label}<span>{apps.length}{zh && ' 个'}</span></h2>
      {device !== 'other' && <small>{mobile ? (zh ? '选择应用，扫码体验' : 'Scan to try') : (zh ? '在新标签页打开' : 'Opens in a new tab')}</small>}
      <div className="am-pages">
        {carousel && <button aria-label={pauseLabel} title={pauseLabel} onClick={() => setPaused(!paused)}>{paused ? <Play size={15} /> : <Pause size={15} />}</button>}
        {pages > 1 && <>
          <span>{zh ? '第 ' + (page + 1) + ' 页' : 'Page ' + (page + 1)}</span>
          <button aria-label={zh ? '上一页' : 'Previous page'} onClick={() => select(((page + pages - 1) % pages) * size)}><ChevronLeft size={17} /></button>
          <button aria-label={zh ? '下一页' : 'Next page'} onClick={() => select(((page + 1) % pages) * size)}><ChevronRight size={17} /></button>
        </>}
      </div>
    </div>
    {mobile && split
      ? <Showcase app={apps[index]} items={items} setHover={setHover} choose={app => select(apps.indexOf(app))} />
      : <div className="am-rows">{items.map(app => <AppRow key={app.key} app={app} mobile={mobile} />)}</div>}
  </section>
}
