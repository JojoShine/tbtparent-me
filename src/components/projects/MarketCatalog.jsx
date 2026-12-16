'use client'

import { useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Columns2, LayoutGrid, Search } from 'lucide-react'
import { featured, hasMobileEntry, selectApps } from '@/lib/app-market'
import { getProjectYear } from '@/lib/project-showcase'
import ProjectYearFilter from './ProjectYearFilter'
import MarketSection from './MarketShowcase'
import { Market } from './MarketUI'

function watchWidth(update) {
  const media = window.matchMedia('(min-width: 768px)')
  media.addEventListener('change', update)
  return () => media.removeEventListener('change', update)
}

export default function MarketCatalog() {
  const { apps, group, groups, filters, favorites, recent, lang, zh } = useContext(Market)
  const [query, setQuery] = useState('')
  const [year, setYear] = useState('')
  const [layout, setLayout] = useState('split')
  const wide = useSyncExternalStore(watchWidth, () => window.matchMedia('(min-width: 768px)').matches, () => true)
  const split = wide && layout === 'split'
  const [searching, setSearching] = useState(false)
  const input = useRef(null)
  const title = groups.find(g => g.id === group)?.title || filters.find(f => f.id === group)?.[lang] || groups[0].title
  const years = [...new Set(apps.map(getProjectYear).filter(Boolean))].sort((a,b) => b-a)
  const results = selectApps(apps, group, query, group === 'recent' ? recent : favorites, year)
  const home = group === 'all' && !query.trim() && !year
  const popular = home ? featured.map(slug => results.find(app => app.slug === slug)).filter(Boolean) : []
  const ordered = [...popular, ...results.filter(app => !popular.includes(app))]
  const desktop = group === 'mobile' ? [] : ordered.filter(app => app.pcUrl)
  const mobile = group === 'desktop' ? [] : ordered.filter(hasMobileEntry)
  const other = ordered.filter(app => !app.pcUrl && !hasMobileEntry(app))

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

  return <div className={'am-catalog ' + (split ? 'am-split' : 'am-stacked')}>
    <header className="am-heading">
      <h1 className="am-wide">{title}</h1><h1 className="am-small">{zh ? '应用市场' : 'App Market'}</h1>
      <button className="am-small" aria-label={zh ? '搜索' : 'Search'} onClick={() => {
        setSearching(!searching)
        if (searching) { setQuery(''); setYear('') }
        else requestAnimationFrame(() => input.current?.focus())
      }}><Search /></button>
      <div className={'am-search' + (searching ? ' is-open' : '')}>
        <label><Search size={18} /><input type="search" ref={input} value={query} onChange={e => setQuery(e.target.value)}
          placeholder={zh ? '搜索应用或功能' : 'Search apps or features'} /><kbd>⌘ K</kbd></label>
        <ProjectYearFilter years={years} value={year} onChange={setYear} lang={lang} />
        <div className="am-toggle am-wide">
          <button aria-pressed={!split} onClick={() => setLayout('grid')}><LayoutGrid size={16} />{zh ? '分区' : 'Grid'}</button>
          <button aria-pressed={split} onClick={() => setLayout('split')}><Columns2 size={16} />{zh ? '并排' : 'Split'}</button>
        </div>
      </div>
    </header>
    <div className="am-results" key={[group, query, year, layout].join(':')} tabIndex={0} role="region" aria-label={zh ? '应用列表' : 'App list'}>
      <div className="am-groups">
        {desktop.length > 0 && <MarketSection key={'pc-' + desktop.map(a => a.key)} device="desktop" apps={desktop} split={split} />}
        {mobile.length > 0 && <MarketSection key={'phone-' + split + mobile.map(a => a.key)} device="mobile" apps={mobile} split={split} />}
      </div>
      {other.length > 0 && <MarketSection key={'other-' + other.map(a => a.key)} device="other" apps={other} />}
      {!results.length && <p className="am-empty">{zh ? '暂无符合条件的应用' : 'No matching apps'}</p>}
    </div>
  </div>
}
