'use client'

import { useContext, useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ExternalLink, LayoutGrid, Maximize, Minimize, Plus, RotateCw, X } from 'lucide-react'
import { AppIcon, Market, QRPanel } from './MarketUI'

const tools = {
  'image-compressor': dynamic(() => import('@/app/(site)/tools/ImageCompressor')),
  'qrcode-generator': dynamic(() => import('@/app/(site)/tools/QRCodeGenerator')),
  'photo-tool': dynamic(() => import('@/app/(site)/tools/PhotoTool')),
  'background-remover': dynamic(() => import('@/app/(site)/tools/BackgroundRemover')),
  'ip-query': dynamic(() => import('@/app/(site)/tools/IPQuery')),
  'ip-calculator': dynamic(() => import('@/app/(site)/tools/IPCalculator')),
  'network-planning': dynamic(() => import('@/app/(site)/tools/NetworkPlanning')),
  'network-latency': dynamic(() => import('@/app/(site)/tools/NetworkLatency')),
  'dns-lookup': dynamic(() => import('@/app/(site)/tools/DNSLookup')),
}

function PhonePreview({ app }) {
  const screen = useRef(null)

  useEffect(() => {
    const element = screen.current
    const observer = new ResizeObserver(([entry]) => {
      element.style.setProperty('--scale', entry.contentRect.width / 440)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  function hideScrollbar({ currentTarget: frame }) {
    const doc = frame.contentDocument
    if (doc) {
      const style = doc.createElement('style')
      style.textContent = 'html { scrollbar-width: none; } html::-webkit-scrollbar { display: none; }'
      doc.head.append(style)
    } else {
      // Local previews load the live app cross-origin. Clip only the browser's scrollbar gutter.
      const host = document.createElement('div')
      const probe = document.createElement('div')
      probe.style.cssText = 'position:fixed;visibility:hidden;overflow:scroll;width:100px;height:100px;scrollbar-width:auto'
      host.attachShadow({ mode: 'closed' }).append(probe)
      document.body.append(host)
      frame.style.setProperty('--gutter', (probe.offsetWidth - probe.clientWidth) + 'px')
      host.remove()
    }
  }

  return <div className="am-device">
    <div className="am-screen" ref={screen}>
      <iframe title={app.name} src={app.url} onLoad={hideScrollbar} allowFullScreen />
    </div>
  </div>
}

function Panel({ app }) {
  const { zh } = useContext(Market)
  const [revision, refresh] = useState(0)
  const Tool = tools[app.tool]
  if (Tool) return <div className="am-tool"><Tool /></div>
  if (app.mode === 'web') return <iframe title={app.name} src={app.url} allowFullScreen />
  return <div className="am-simulator">
    <PhonePreview key={revision} app={app} />
    <div className="am-companion">
      <QRPanel app={app} />
      <button onClick={() => refresh(n => n + 1)}><RotateCw size={15} />{zh ? '重新加载' : 'Reload'}</button>
    </div>
  </div>
}

export default function Workbench({ active }) {
  const { apps, zh, record } = useContext(Market)
  const key = active?.key
  const [lastKey, setLastKey] = useState(null)
  const [keys, setKeys] = useState([])
  const [expanded, setExpanded] = useState(false)
  const tabsRef = useRef(null)
  const router = useRouter()
  const market = zh ? '应用市场' : 'App Market'

  if (lastKey !== key) {
    setLastKey(key)
    if (key && !keys.includes(key)) setKeys([...keys, key])
    if (!key) setExpanded(false)
  }
  useEffect(() => {
    tabsRef.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [key])
  useEffect(() => {
    const escape = event => { if (event.key === 'Escape') setExpanded(false) }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [])

  const tabs = keys.map(id => apps.find(a => a.key === id)).filter(Boolean)
  function close(id) {
    const rest = keys.filter(k => k !== id)
    if (id === key) router.replace(rest.length ? '/projects?open=' + rest.at(-1) : '/projects')
    setKeys(rest)
  }
  const fullLabel = expanded ? (zh ? '退出全屏' : 'Exit full screen') : (zh ? '全屏' : 'Full screen')
  const marketLink = <Link href="/projects" aria-label={market}><LayoutGrid size={20} /><span>{market}</span></Link>

  return <section hidden={!active} className={'am-work' + (expanded ? ' am-expanded' : '')}>
    <aside>{marketLink}
      {tabs.map(app => <Link replace href={'/projects?open=' + app.key} key={app.key} title={app.name} aria-label={app.name}
        onClick={() => record(app.key)} aria-current={app === active ? 'page' : undefined}><AppIcon app={app} /></Link>)}
      <Link href="/projects" aria-label={zh ? '添加应用' : 'Add app'}><Plus /></Link>
    </aside>
    <div className="am-tabs">
      {marketLink}
      <div ref={tabsRef}>{tabs.map(app => <div key={app.key} aria-current={app === active ? 'page' : undefined}>
        <Link replace href={'/projects?open=' + app.key} onClick={() => record(app.key)}><AppIcon app={app} />{app.name}</Link>
        <button aria-label={(zh ? '关闭 ' : 'Close ') + app.name} onClick={() => close(app.key)}><X size={16} /></button>
      </div>)}</div>
      {active && <a target="_blank" rel="noopener noreferrer" href={active.url} aria-label={zh ? '新窗口打开' : 'Open in new window'}><ExternalLink size={18} /></a>}
      <button aria-label={fullLabel} title={fullLabel} onClick={() => setExpanded(!expanded)}>{expanded ? <Minimize size={18} /> : <Maximize size={18} />}</button>
    </div>
    {tabs.map(app => <div key={app.key} hidden={app !== active} className="am-panel"><Panel app={app} /></div>)}
  </section>
}
