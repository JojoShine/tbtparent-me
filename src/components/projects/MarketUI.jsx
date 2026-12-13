'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { AppWindow, ArrowUpRight, Box, Database, Eye, FileText, Globe, ImageIcon, KeyRound, NotebookPen, QrCode, Shield, Smartphone, Sparkles, Star, Terminal, UserRound } from 'lucide-react'
import { getProjectQrCode } from '@/lib/project-qr-code'

export const Market = createContext(null)

const icons = {
  qingwen: 'qingwen/logo.svg', flowcraft: 'flowcraft/logo.svg', owl: 'owl/logo.png',
  custom_app: 'custom-app/logo.svg', 'app-portfolio': 'app-portfolio/brand-mark.png',
  'image-compressor': [ImageIcon, '#3388ec'], 'qrcode-generator': [QrCode, '#fafafa'],
  'background-remover': [UserRound, '#f57553'], 'photo-tool': [UserRound, '#9270df'],
  datamesh: [Database, '#466ae5'], ocula: [Eye, '#13868a'], 'ant-eyes': [Terminal, '#274531'],
  lockora: [KeyRound, '#a26638'], inkflow: [NotebookPen, '#455c72'], wisp: [FileText, '#6b70ce'],
  wisper: [Box, '#937143'], 'task sprite': [Sparkles, '#b45180'], custom_wechat_app: [Smartphone, '#259252'],
}

export function AppIcon({ app }) {
  const icon = icons[app.slug]
  if (typeof icon === 'string') return <Image unoptimized src={'/images/projects/' + icon} alt="" width={80} height={80} className="am-icon" />
  const [Glyph, background] = icon || [app.tool ? Globe : AppWindow, '#48647e']
  return <span className="am-icon" style={{ backgroundColor: background, color: app.slug === 'qrcode-generator' ? '#111' : 'white' }}>
    <Glyph size="62%" strokeWidth={2.1} />
  </span>
}

export function Favorite({ app, label }) {
  const { favorites, toggle, zh } = useContext(Market)
  const saved = favorites.includes(app.key)
  const title = saved ? (zh ? '取消收藏' : 'Unfavorite') : (zh ? '收藏' : 'Favorite')
  return <button type="button" className="am-fav" aria-label={title + ' ' + app.name} aria-pressed={saved}
    onClick={() => toggle(app.key)}><Star size={19} fill={saved ? 'currentColor' : 'none'} />{label && title}</button>
}

export function QRPanel({ app }) {
  const { zh } = useContext(Market)
  const [src, setSrc] = useState('')
  useEffect(() => {
    let live = true
    getProjectQrCode(app, { width: 400, margin: 3 }).then(url => { if (live) setSrc(url) })
      .catch(() => { if (live) setSrc(null) })
    return () => { live = false }
  }, [app])
  return <div className="am-qr">
    <strong>{zh ? '扫码体验' : 'Scan on your phone'}</strong>
    {src ? <a href={src} download={app.mobileQrUrl ? undefined : app.slug + '-qr.png'} target="_blank" rel="noopener noreferrer">
      <Image unoptimized src={src} width={192} height={192} alt={app.name + (zh ? ' 二维码' : ' QR code')} />
    </a> : <span>{src === null ? (zh ? '二维码暂不可用' : 'QR unavailable') : '…'}</span>}
    <span>{app.name}</span>
    {app.mobileUrl && <a href={app.mobileUrl} target="_blank" rel="noopener noreferrer">{zh ? '直接打开' : 'Open link'} <ArrowUpRight size={15} /></a>}
  </div>
}

export function Launch({ app, large = false }) {
  const { zh, record, scan } = useContext(Market)
  const external = app.mode === 'external'
  const phone = app.mode === 'phone'
  const action = app.url?.startsWith('https://www.npmjs.com/package/') ? 'npm'
    : external ? (zh ? '访问' : 'Visit') : large ? (zh ? '打开应用' : 'Open app') : (zh ? '打开' : 'Open')
  return <>
    {app.url && (external
      ? <a className="am-action" href={app.url} onClick={() => record(app.key)} target="_blank" rel="noopener noreferrer">{action} <ArrowUpRight size={14} /></a>
      : <Link className="am-action" href={'/projects?open=' + app.key} prefetch={false} onClick={() => record(app.key)}>
          {phone ? <><span className="am-wide">{zh ? '电脑体验' : 'Try on PC'}</span><span className="am-small">{action}</span></> : action}
        </Link>)}
    {(app.mobileUrl || app.mobileQrUrl) && <button type="button" className={'am-scan' + (app.mobileUrl ? ' am-wide' : '')}
      onClick={() => scan(app)}><QrCode size={16} />{zh ? '扫码体验' : 'Scan QR'}</button>}
    {large && app.pcUrl && app.pcUrl !== app.url && <a href={app.pcUrl} target="_blank" rel="noopener noreferrer">{zh ? 'PC 入口' : 'Desktop'} ↗</a>}
  </>
}

export const categoryIcons = { personal: NotebookPen, development: Terminal, data: Database, security: Shield, office: AppWindow, network: Globe, other: Box }
