'use client'

import { useContext, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, Box, ChevronLeft, ChevronRight, Monitor, Pause, Play, ScanLine, Smartphone } from 'lucide-react'
import { AppIcon, Favorite, Market, QRImage } from './MarketUI'
import library from '../../../public/images/projects/previews/library.jpg'
import quiz from '../../../public/images/projects/previews/quiz.jpg'
import greenPoints from '../../../public/images/projects/previews/green-points.jpg'
import coupon from '../../../public/images/projects/previews/coupon.jpg'
import enrollment from '../../../public/images/projects/previews/enrollment.jpg'
import policyMatch from '../../../public/images/projects/previews/policy-match.jpg'
import cityCoupon from '../../../public/images/projects/previews/city-coupon.jpg'
import homeService from '../../../public/images/projects/previews/home-service.jpg'
import mahjong from '../../../public/images/projects/previews/mahjong.jpg'
import smartCommunity from '../../../public/images/projects/previews/smart-community.jpg'
import firstAid from '../../../public/images/projects/previews/first-aid.jpg'
import rental from '../../../public/images/projects/previews/rental.jpg'
import danceStudio from '../../../public/images/projects/previews/dance-studio.jpg'
import petService from '../../../public/images/projects/previews/pet-service.jpg'
import sports from '../../../public/images/projects/previews/sports.jpg'
import canteen from '../../../public/images/projects/previews/canteen.jpg'
import carCare from '../../../public/images/projects/previews/car-care.jpg'
import aiQuote from '../../../public/images/projects/previews/ai-quote.jpg'
import haianFood from '../../../public/images/projects/previews/haian-food.jpg'
import haianTour from '../../../public/images/projects/previews/haian-tour.jpg'

const previews = {
  library, quiz, 'green-points': greenPoints, coupon, enrollment,
  'policy-match': policyMatch, 'city-coupon': cityCoupon, 'home-service': homeService, mahjong,
  'smart-community': smartCommunity, 'first-aid': firstAid, rental, 'dance-studio': danceStudio,
  'pet-service': petService, sports, canteen, 'car-care': carCare, 'ai-quote': aiQuote,
  'haian-food': haianFood, 'haian-tour': haianTour,
}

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

function MobilePages({ strip, paging, children }) {
  const start = useRef(null)
  function begin(event) {
    if (!paging || !event.isPrimary || event.button !== 0) return
    start.current = { x: event.clientX, y: event.clientY }
  }
  function move(event) {
    if (!start.current || !event.isPrimary) return
    if (event.buttons && Math.abs(event.clientX - start.current.x) > 12) {
      // Capture on the strip so a drag ending on an icon won't also open it.
      event.currentTarget.setPointerCapture(event.pointerId)
    }
  }
  function end(event) {
    if (!start.current || !event.isPrimary) return
    const dx = event.clientX - start.current.x
    const dy = event.clientY - start.current.y
    start.current = null
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) paging.turn(dx < 0 ? 1 : -1)
  }
  return <div className={strip ? 'am-strip' : 'am-mobile-list'} onPointerDown={begin} onPointerMove={move}
    onPointerUp={end} onPointerCancel={() => { start.current = null }} onDragStart={event => event.preventDefault()}>
    {strip && paging?.previous}
    {children}
    {strip ? paging?.next : paging && <div className="am-pages">{paging.previous}{paging.label}{paging.next}</div>}
  </div>
}

function Showcase({ app, items, choose, setHover, paging }) {
  const { zh, scan } = useContext(Market)
  const preview = Object.hasOwn(previews, app.slug) && previews[app.slug]
  const visual = preview
    ? <Image key={app.key} className="am-shot" loading="eager" unoptimized src={preview} width={390} height={844}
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
    <MobilePages strip paging={paging}>
      <div className="am-strip-items">
        {items.map(item => <button key={item.key} title={item.name} aria-pressed={item.key === app.key} onClick={() => choose(item)}>
          <AppIcon app={item} /><span>{zh ? item.name.replace('消费券-专项场景', '专项消费券').replace('消费券-通用场景', '通用消费券') : item.name}</span>
        </button>)}
      </div>
    </MobilePages>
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
  const turn = direction => select(((page + pages + direction) % pages) * size)
  const paging = pages > 1 ? {
    turn,
    label: <span>{zh ? '第 ' + (page + 1) + ' 页' : 'Page ' + (page + 1)}</span>,
    previous: <button aria-label={zh ? '上一页' : 'Previous page'} onClick={() => turn(-1)}><ChevronLeft size={18} /></button>,
    next: <button aria-label={zh ? '下一页' : 'Next page'} onClick={() => turn(1)}><ChevronRight size={18} /></button>,
  } : null
  const rows = <div className="am-rows">{items.map(app => <AppRow key={app.key} app={app} mobile={mobile} />)}</div>
  const label = mobile ? (zh ? '移动应用' : 'Mobile apps') : device === 'desktop' ? (zh ? '电脑系统' : 'Desktop') : (zh ? '其他项目' : 'Other projects')
  const Icon = mobile ? Smartphone : device === 'desktop' ? Monitor : Box
  const pauseLabel = paused ? (zh ? '继续轮播' : 'Resume rotation') : (zh ? '暂停轮播' : 'Pause rotation')
  return <section ref={section} aria-label={label} className={'am-group am-' + device}>
    <div className="am-section">
      <h2><Icon size={21} />{label}<span>{apps.length}{zh && ' 个'}</span></h2>
      {device !== 'other' && <small>{mobile ? (zh ? '选择应用，扫码体验' : 'Scan to try') : (zh ? '在新标签页打开' : 'Opens in a new tab')}</small>}
      <div className="am-pages">
        {carousel && <button aria-label={pauseLabel} title={pauseLabel} onClick={() => setPaused(!paused)}>{paused ? <Play size={15} /> : <Pause size={15} />}</button>}
        {!mobile && paging && <>{paging.label}{paging.previous}{paging.next}</>}
      </div>
    </div>
    {mobile && split
      ? <Showcase paging={paging} app={apps[index]} items={items} setHover={setHover} choose={app => select(apps.indexOf(app))} />
      : mobile ? <MobilePages paging={paging}>{rows}</MobilePages> : rows}
  </section>
}
