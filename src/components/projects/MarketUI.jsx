'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { AppWindow, ArrowUpRight, Box, Database, Monitor, NotebookPen, QrCode, Shield, Smartphone, Star, Terminal } from 'lucide-react'
import { getProjectQrCode } from '@/lib/project-qr-code'

export const Market = createContext(null)

const icons = {
  library: 'icons/library.svg',
  quiz: 'icons/quiz.svg',
  qingwen: 'icons/qingwen.svg',
  'green-points': 'icons/green-points.svg',
  datamesh: 'icons/datamesh.svg',
  enrollment: 'icons/enrollment.svg',
  ocula: 'icons/ocula.svg',
  'ant-eyes': 'icons/ant-eyes.svg',
  wisp: 'icons/wisp.svg',
  wisper: 'icons/wisper.svg',
  'task sprite': 'icons/task-sprite.svg',
  inkflow: 'icons/inkflow.svg',
  custom_app: 'icons/custom-app.svg',
  coupon: 'icons/coupon.svg',
  'city-coupon': 'icons/city-coupon.svg',
  'home-service': 'icons/home-service.svg',
  mahjong: 'icons/mahjong.svg',
  'smart-community': 'icons/smart-community.svg',
  'first-aid': 'icons/first-aid.svg',
  rental: 'icons/rental.svg',
  'dance-studio': 'icons/dance-studio.svg',
  'pet-service': 'icons/pet-service.svg',
  sports: 'icons/sports.svg',
  canteen: 'icons/canteen.svg',
  'car-care': 'icons/car-care.svg',
  'ai-quote': 'icons/ai-quote.svg',
  'haian-food': 'icons/haian-food.svg',
  'haian-tour': 'icons/haian-tour.svg',
  'policy-match': 'icons/policy-match.svg',
  custom_wechat_app: 'icons/custom-wechat-app.svg',
  owl: 'icons/owl.svg',
  lockora: 'icons/lockora.svg',
  flowcraft: 'flowcraft/logo.svg',
}

export function AppIcon({ app }) {
  const icon = icons[app.slug]
  if (typeof icon === 'string') return <Image unoptimized src={'/images/projects/' + icon} alt="" width={80} height={80} className="am-icon" />
  return <span className="am-icon" style={{ backgroundColor: '#48647e', color: 'white' }}>
    <AppWindow size="62%" />
  </span>
}

export function Favorite({ app, label }) {
  const { favorites, toggle, zh } = useContext(Market)
  const saved = favorites.includes(app.key)
  const title = saved ? (zh ? '取消收藏' : 'Unfavorite') : (zh ? '收藏' : 'Favorite')
  return <button type="button" className="am-fav" aria-label={title + ' ' + app.name} aria-pressed={saved}
    onClick={() => toggle(app.key)}><Star size={19} fill={saved ? 'currentColor' : 'none'} />{label && title}</button>
}

export function QRImage({ app, download = false }) {
  const { zh } = useContext(Market)
  const [src, setSrc] = useState('')
  useEffect(() => {
    let live = true
    getProjectQrCode(app, { width: 400, margin: 3 }).then(url => { if (live) setSrc(url) })
      .catch(() => { if (live) setSrc(null) })
    return () => { live = false }
  }, [app])
  if (!src) return <span>{src === null ? (zh ? '二维码暂不可用' : 'QR unavailable') : '…'}</span>
  const image = <Image unoptimized src={src} width={192} height={192} alt={app.name + (zh ? ' 二维码' : ' QR code')} />
  return download ? <a href={src} download={app.mobileQrUrl ? undefined : app.slug + '-qr.png'} target="_blank" rel="noopener noreferrer">{image}</a> : image
}

export function QRPanel({ app }) {
  const { zh } = useContext(Market)
  return <div className="am-qr">
    <strong>{zh ? '扫码体验' : 'Scan on your phone'}</strong>
    <QRImage key={app.key} app={app} download />
    <span>{app.name}</span>
    {app.mobileUrl && <a href={app.mobileUrl} target="_blank" rel="noopener noreferrer">{zh ? '直接打开' : 'Open link'} <ArrowUpRight size={15} /></a>}
  </div>
}

export function Launch({ app, large = false }) {
  const { zh, record, scan } = useContext(Market)
  const external = app.mode !== 'phone'
  const action = app.url?.startsWith('https://www.npmjs.com/package/') ? 'npm'
    : app.mode === 'external' ? (zh ? '访问' : 'Visit') : large ? (zh ? '打开应用' : 'Open app') : (zh ? '打开' : 'Open')
  return <>
    {app.url && (external
      ? <a className="am-action" href={app.url} onClick={() => record(app.key)} target="_blank" rel="noopener noreferrer">{action} <ArrowUpRight size={14} /></a>
      : <Link className="am-action" href={'/projects?open=' + app.key} prefetch={false} onClick={() => record(app.key)}>
          <span className="am-wide">{zh ? '电脑体验' : 'Try on PC'}</span><span className="am-small">{action}</span>
        </Link>)}
    {(app.mobileUrl || app.mobileQrUrl) && <button type="button" className={'am-scan' + (app.mobileUrl ? ' am-wide' : '')}
      onClick={() => scan(app)}><QrCode size={16} />{zh ? '扫码体验' : 'Scan QR'}</button>}
    {large && app.pcUrl && app.pcUrl !== app.url && <a href={app.pcUrl} target="_blank" rel="noopener noreferrer">{zh ? 'PC 入口' : 'Desktop'} ↗</a>}
  </>
}

export const categoryIcons = { desktop: Monitor, personal: NotebookPen, development: Terminal, data: Database, security: Shield, mobile: Smartphone, other: Box }
