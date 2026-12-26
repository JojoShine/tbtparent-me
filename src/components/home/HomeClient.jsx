'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, MessageCircleMore } from 'lucide-react'
import { useLang } from '@/hooks/useLang'
import { useTheme } from '@/hooks/useTheme'
import { Market, QRImage } from '@/components/projects/MarketUI'
import Contact, { Popup } from '@/components/inn/Contact'
import Artwork from '@/components/inn/Artwork'

const captions = {
  'pet-service': ['爪邻', 'Paw Neighbor', '预约宠物洗护、上门喂养和寄养服务', 'Book pet grooming, home visits and boarding'],
  'haian-tour': ['乐游海安', 'Explore Hai’an', '城市旅游与文化服务，一站式畅游海安', 'A local guide to Hai’an'],
  wisp: ['Wisp', 'Wisp', '简洁高效的 Markdown 写作工具，专为专注而生', 'A distraction-free Markdown editor'],
}

export default function HomeClient({ featured, count }) {
  const zh = useLang().lang === 'zh'
  const { toggleTheme } = useTheme()
  const [scan, setScan] = useState(null)

  return <div className="inn-page">
    <section className="inn-hero inn-desk">
      <div className="inn-copy">
        <p className="inn-script">{zh ? '你好，我是 ' : 'Hello, I’m '}<i>tbtparent</i></p>
        <h1>{zh ? '甜宝塔的技术客栈' : 'The Tech Inn'}<small>甜宝塔</small></h1>
        <p>{zh ? '我是一名独立技术解决方案工程师。' : 'I’m an independent technology solutions engineer.'}<br />
          {zh ? '设计、开发、运维、数据和 AI，都可以聊。' : 'Let’s talk design, software, operations, data or AI.'}</p>
        <div className="inn-row">
          <Contact><MessageCircleMore />{zh ? '和我聊聊' : 'Let’s talk'}</Contact>
          <span className="inn-status">{zh ? '可接新项目' : 'Available for projects'}</span>
        </div>
      </div>
      <div className="inn-illustration">
        <Artwork name="desk" />
        <button className="inn-lamp" title={zh ? '点台灯切换昼夜' : 'Toggle the lamp'} onClick={toggleTheme} />
      </div>
    </section>
    <div className="inn-section">
      <h2>{zh ? '客栈作品簿' : 'Selected work'}</h2>
      <Link href="/projects">{zh ? '查看全部 ' + count + ' 个项目' : 'All ' + count + ' projects'} ↗</Link>
    </div>
    <div className="inn-grid">
      {featured.map(app => {
        const [cn, en, description, subtitle] = captions[app.slug]
        const title = zh ? cn : en
        const mobile = !!app.mobile_url
        return <article key={app.key}>
          <a className="inn-preview" data-app={app.slug} aria-label={title} href={app.url} target="_blank" rel="noopener noreferrer">
            <Artwork name={app.slug} />
          </a>
          <div className="inn-caption">
            <Link href={'/projects/' + app.key}>{title}</Link>
            {mobile && <button className="inn-scan" onClick={() => setScan({ ...app, name: title })}>
              {zh ? '扫码体验' : 'Scan'} <ArrowUpRight />
            </button>}
            <a className={mobile ? 'inn-touch' : ''} href={app.url} target="_blank" rel="noopener noreferrer">
              {zh ? (mobile ? '直接体验' : '查看应用') : 'Open'} <ArrowUpRight />
            </a>
          </div>
          <p>{zh ? description : subtitle}</p>
        </article>
      })}
    </div>
    {scan && <Popup title={scan.name} onClose={() => setScan(null)}>
      <p>{zh ? '手机扫码体验' : 'Scan on your phone'}</p>
      <Market.Provider value={{ zh }}><QRImage app={scan} /></Market.Provider>
      <Link href={'/projects?open=' + scan.key}>{zh ? '电脑预览' : 'Preview here'} ↗</Link>
    </Popup>}
  </div>
}
