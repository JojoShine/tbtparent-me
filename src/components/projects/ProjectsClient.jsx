'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Clock3, LayoutGrid, Star, X } from 'lucide-react'
import { useLang } from '@/hooks/useLang'
import { hasMobileEntry, isAppCollection, marketApps } from '@/lib/app-market'
import { projectCategories } from '@/lib/project-categories'
import { AppIcon, Market, QRPanel, categoryIcons } from './MarketUI'
import Workbench from './Workbench'

const categories = projectCategories.map(c => c.id === 'other' ? { ...c, zh: '其他应用', en: 'Other apps' } : c)

function useSavedKeys(name) {
  const [keys, setKeys] = useState([])
  useEffect(() => {
    function load() {
      try {
        const saved = JSON.parse(localStorage.getItem(name))
        setKeys(Array.isArray(saved) ? saved : [])
      } catch { /* Storage may be disabled. */ }
    }
    load()
    window.addEventListener('storage', load)
    return () => window.removeEventListener('storage', load)
  }, [name])
  function save(next) {
    setKeys(next)
    try { localStorage.setItem(name, JSON.stringify(next)) } catch { /* Keep session state. */ }
  }
  return [keys, save]
}

export default function ProjectsClient({ projects, children }) {
  const { lang } = useLang()
  const zh = lang === 'zh'
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const apps = useMemo(() => marketApps(projects, lang), [projects, lang])
  const [favorites, saveFavorites] = useSavedKeys('market.favorites')
  const [recent, saveRecent] = useSavedKeys('market.recent')
  const [qr, scan] = useState(null)
  const dialog = useRef(null)
  const body = useRef(null)
  const active = apps.find(app => app.key === params.get('open') && app.mode !== 'external')
  const collection = projects.find(isAppCollection)
  const collectionKey = collection ? String(collection.id) : null
  const group = collectionKey && params.get('open') === collectionKey ? 'mobile' : params.get('group') || 'all'
  const groups = [
    { id: 'all', title: zh ? '全部应用' : 'All apps', Icon: LayoutGrid },
    { id: 'recent', title: zh ? '最近使用' : 'Recent', Icon: Clock3 },
    { id: 'favorites', title: zh ? '我的收藏' : 'Favorites', Icon: Star },
  ]
  const devices = [
    { id: 'desktop', zh: '电脑系统', en: 'Desktop' },
    { id: 'mobile', zh: '移动应用', en: 'Mobile apps' },
  ].filter(c => c.id === 'desktop' ? apps.some(a => a.pcUrl) : apps.some(hasMobileEntry))
  const categoriesInUse = categories.filter(c => c.id !== 'mobile' && apps.some(a => a.category === c.id))
  const filters = [...devices, ...categoriesInUse]
  const record = key => saveRecent([key, ...recent.filter(k => k !== key)].slice(0, 30))
  const toggle = key => saveFavorites(favorites.includes(key) ? favorites.filter(k => k !== key) : [key, ...favorites])
  const href = id => id === 'all' ? '/projects' : '/projects?group=' + id
  const recentApps = recent.map(key => apps.find(a => a.key === key)).filter(app => app?.url).slice(0, 4)
  const home = pathname === '/projects'

  useEffect(() => {
    if (qr) dialog.current.showModal()
  }, [qr])

  useEffect(() => {
    if (body.current) body.current.scrollTop = 0
  }, [pathname])

  function item(id, title, Icon) {
    return <Link key={id} href={href(id)} aria-current={group === id ? 'page' : undefined}>
      <Icon size={19} /><span>{title}</span>
    </Link>
  }

  return <Market.Provider value={{ apps, collectionKey, zh, lang, group, groups, filters, favorites, toggle, recent, record, scan }}>
    <div className="am-root">
      <div className={'am-shell' + (home ? ' am-home' : '')} hidden={!!active}>
        <aside className="am-sidebar">
          <h2>{zh ? '应用市场' : 'App Market'}</h2>
          <nav>{groups.map(g => item(g.id, g.title, g.Icon))}
            <select aria-label={zh ? '分类' : 'Categories'} className="am-small" value={filters.some(c => c.id === group) ? group : ''}
              onChange={e => router.push(href(e.target.value || 'all'))}>
              <option value="">{zh ? '分类' : 'Filter'}</option>
              {filters.map(c => <option key={c.id} value={c.id}>{c[lang]}</option>)}
            </select>
          </nav>
          {devices.length > 0 && <nav><small>{zh ? '使用设备' : 'Devices'}</small>{devices.map(c => item(c.id, c[lang], categoryIcons[c.id]))}</nav>}
          <nav><small>{zh ? '分类' : 'Categories'}</small>{categoriesInUse.map(c => item(c.id, c[lang], categoryIcons[c.id]))}</nav>
          {recentApps.length > 0 && <nav className="am-recent"><small>{zh ? '最近打开' : 'Recently opened'}</small>
            {recentApps.map(app => <Link key={app.key} onClick={() => record(app.key)}
              href={app.url}
              target="_blank" rel="noopener noreferrer"><AppIcon app={app} />{app.name}</Link>)}
          </nav>}
        </aside>
        <div ref={body} className="am-body">{children}</div>
      </div>
      <Workbench active={active} />
      <dialog ref={dialog} className="am-dialog" onClose={() => scan(null)} onClick={event => {
        if (event.target === dialog.current) dialog.current.close()
      }}>
        <button aria-label={zh ? '关闭' : 'Close'} onClick={() => dialog.current.close()}><X size={20} /></button>
        {qr && <QRPanel app={qr} />}
      </dialog>
    </div>
  </Market.Provider>
}
