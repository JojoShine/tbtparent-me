'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X, Search, ArrowLeft, ArrowUpRight } from 'lucide-react'
import Logo from '@/components/ui/Logo'
import ThemeToggle from '@/components/ui/ThemeToggle'
import Contact from '@/components/inn/Contact'
import LanguageSwitch from '@/components/ui/LanguageSwitch'
import { useTheme } from '@/hooks/useTheme'
import { useLang } from '@/hooks/useLang'
import { BUILTIN_TOOLS as builtinTools, getToolPath } from '@/lib/tool-catalog'
import { isAppCollection } from '@/lib/app-market'
import { getLibraryPath } from '@/lib/public-routes'

export default function Navbar() {
  const pathname = usePathname()
  const zh = useLang().lang === 'zh'
  const { mode, setTheme } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const menu = useRef(null)
  const homeLabel = pathname.startsWith('/projects')
    ? <span className="inline-flex items-center gap-1 whitespace-nowrap text-[var(--accent)]">
        <ArrowLeft size="1em" aria-hidden="true" />{zh ? '返回首页' : 'Home'}
      </span>
    : (zh ? '技术客栈' : 'Studio')
  const navItems = [
    ['/', homeLabel, pathname === '/'],
    [getLibraryPath(), zh ? '创作空间' : 'Stories & Games', /^\/(library|game)(\/|$)/.test(pathname)],
    ['/services', zh ? '技术服务' : 'Services'],
    ['/about', zh ? '关于我' : 'About'],
    ['/blog', zh ? '随笔' : 'Essays'],
  ]
  useEffect(() => {
    if (!menuOpen) return
    const outside = e => { if (!menu.current?.contains(e.target)) setMenuOpen(false) }
    const escape = e => { if (e.key === 'Escape') setMenuOpen(false) }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [menuOpen])

  const links = navItems.map(([path, label, active]) =>
    <Link key={path} href={path} onClick={() => setMenuOpen(false)}
      aria-current={(active ?? pathname.startsWith(path)) ? 'page' : undefined}>{label}</Link>)
  return <>
    <header className="inn-header">
      <Logo />
      <nav>{links}</nav>
      <div className="inn-actions">
        <ThemeToggle />
        <Contact>{zh ? '聊聊需求' : 'Contact'} <ArrowUpRight size={18} /></Contact>
        <div ref={menu} className="inn-extra">
          <button aria-label={zh ? '更多菜单' : 'Menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X /> : <Menu />}
          </button>
          {menuOpen && <div className="inn-menu">
            <button onClick={() => { setMenuOpen(false); setSearchOpen(true) }}><Search size={17} />{zh ? '搜索' : 'Search'}</button>
            <label><input type="checkbox" checked={mode === 'system'}
              onChange={e => setTheme(e.target.checked ? 'system' : 'auto')} />{zh ? '跟随系统主题' : 'Use system theme'}</label>
            {mode !== 'system' && <button disabled={mode === 'auto'} onClick={() => setTheme('auto')}>
              {mode === 'auto' ? (zh ? '20:00 – 07:00 深色' : 'Dark 20:00 – 07:00') : (zh ? '恢复定时切换' : 'Resume schedule')}
            </button>}
            <LanguageSwitch />
            <a href="https://github.com/JojoShine" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
            <a href="/api/rss">RSS ↗</a>
          </div>}
        </div>
      </div>
    </header>
    {searchOpen && <SearchModal onClose={() => setSearchOpen(false)} />}
  </>
}

// 搜索弹窗组件

const searchPages = [
  { key: 'idiom-game', label_zh: '成语闯关', label_en: 'Idiom Game', description_zh: '猜成语小游戏', path: '/game/idiom' },
  { key: 'takuzu-game', label_zh: 'XXOO', label_en: 'Takuzu', description_zh: 'XXOO逻辑棋游戏', path: '/game/takuzu' },
  { key: 'guess-number-game', label_zh: '猜数字', label_en: 'Guess Number', description_zh: '猜数字xAyB游戏', path: '/game/guess-number' },
]

function SearchModal({ onClose }) {
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('') // 仅在输入法确认后才更新，用于过滤
  const composingRef = useRef(false)
  const [cache, setCache] = useState(null)
  
  // ESC 关闭
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [onClose])
  
  // 打开时加载全部可搜索数据（只请求一次）
  useEffect(() => {
    Promise.all([
      fetch('/api/blog?pageSize=100').then(r => r.json()).then(d => d.blogs || []).catch(() => []),
      fetch('/api/projects').then(r => r.json()).catch(() => []),
      fetch('/api/tools').then(r => r.json()).catch(() => []),
      fetch('/api/archive/novels').then(r => r.json()).catch(() => []),
    ]).then(([blogs, projects, tools, novels]) => {
      setCache({
        blogs: Array.isArray(blogs) ? blogs : [],
        projects: Array.isArray(projects) ? projects.filter(p => !isAppCollection(p)) : [],
        tools: Array.isArray(tools) ? tools : [],
        novels: Array.isArray(novels) ? novels : [],
      })
    })
  }, [])
  
  // 客户端过滤
  const match = (text, q) => text && text.toLowerCase().includes(q.toLowerCase())
  
  const q = search.trim()
  const results = !q || !cache ? null : {
    blogs: cache.blogs.filter(b =>
      match(b.title_zh, q) || match(b.title_en, q) ||
      match(b.excerpt_zh, q) || match(b.excerpt_en, q)
    ),
    projects: cache.projects.filter(p =>
      match(p.name_zh, q) || match(p.name_en, q) ||
      match(p.description_zh, q) || match(p.description_en, q)
    ),
    tools: [
      ...builtinTools.filter(t =>
        match(t.label_zh, q) || match(t.label_en, q) || match(t.category_zh, q)
      ).map(t => ({ id: t.key, name_zh: t.label_zh, description_zh: t.category_zh, _builtin: true })),
      ...cache.tools.filter(t =>
        t.available && (
          match(t.name_zh, q) || match(t.name_en, q) ||
          match(t.description_zh, q) || match(t.description_en, q)
        )
      ),
    ],
    pages: searchPages.filter(p =>
      match(p.label_zh, q) || match(p.label_en, q) || match(p.description_zh, q)
    ),
    novels: cache.novels.filter(n =>
      match(n.title_zh, q) || match(n.title_en, q) ||
      match(n.description_zh, q) || match(n.description_en, q)
    ),
  }
  
  const totalCount = results
    ? results.blogs.length + results.projects.length + results.tools.length + results.novels.length + results.pages.length
    : 0
  
  return (
    <div 
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] md:pt-[15vh]"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)', overflow: 'hidden' }}
      onClick={onClose}
    >
      <div 
        className="w-full max-w-[calc(100vw-2rem)] md:max-w-lg lg:max-w-2xl mx-4 rounded-lg shadow-2xl border overflow-hidden"
        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg)', maxHeight: '80vh', overflow: 'hidden' }}
        onClick={e => e.stopPropagation()}
      >
        {/* 搜索输入框 */}
        <div className="flex items-center gap-3 p-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <Search className="w-5 h-5 flex-shrink-0" style={{ color: 'var(--muted)' }} />
          <input
            type="text"
            value={query}
            onChange={e => {
              setQuery(e.target.value)
              if (!composingRef.current) setSearch(e.target.value)
            }}
            onCompositionStart={() => { composingRef.current = true }}
            onCompositionEnd={e => {
              composingRef.current = false
              setSearch(e.target.value)
            }}
            placeholder="搜索随笔、应用、工具、游戏..."
            className="flex-1 min-w-0 bg-transparent outline-none font-mono text-base placeholder:text-[color:var(--muted)]"
            style={{ color: 'var(--fg)' }}
            autoFocus
          />
          {query && (
            <button
              onClick={() => { setQuery(''); setSearch('') }}
              className="p-1 hover:opacity-70 transition-opacity"
              style={{ color: 'var(--muted)' }}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        
        {/* 搜索结果区域 */}
        {!q ? (
          <div className="text-center text-[color:var(--muted)] p-6">
            <p className="font-mono text-sm">输入关键词开始搜索</p>
            <p className="font-mono text-xs mt-2">支持随笔、应用、工具、游戏检索</p>
          </div>
        ) : !cache ? (
          <div className="text-center text-[color:var(--muted)] p-6">
            <p className="font-mono text-sm">加载中...</p>
          </div>
        ) : (
          <div className="overflow-y-auto px-4 py-4 pb-8" style={{ maxHeight: '60vh' }}>
            {totalCount === 0 ? (
              <div className="text-center text-[color:var(--muted)] py-8">
                <p className="font-mono text-sm">没有找到相关结果</p>
              </div>
            ) : (
              <div className="space-y-4">
                {results.blogs.length > 0 && (
                  <div>
                    <h3 className="font-mono text-xs mb-2 text-[color:var(--muted)]">随笔</h3>
                    <div className="space-y-2">
                      {results.blogs.map(blog => (
                        <Link key={blog.id} href={`/blog/${blog.slug}`} onClick={onClose}
                          className="block p-3 rounded transition-colors hover:opacity-70"
                          style={{ backgroundColor: 'var(--border)' }}>
                          <p className="font-mono text-sm text-[color:var(--fg)]">{blog.title_zh}</p>
                          {blog.excerpt_zh && (
                            <p className="font-mono text-xs mt-1 text-[color:var(--muted)] line-clamp-2">{blog.excerpt_zh}</p>
                          )}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
                {results.projects.length > 0 && (
                  <div>
                    <h3 className="font-mono text-xs mb-2 text-[color:var(--muted)]">应用</h3>
                    <div className="space-y-2">
                      {results.projects.map(project => (
                        <Link key={project.id} href={`/projects/${project.id}`} onClick={onClose}
                          className="block p-3 rounded transition-colors hover:opacity-70"
                          style={{ backgroundColor: 'var(--border)' }}>
                          <p className="font-mono text-sm text-[color:var(--fg)]">{project.name_zh}</p>
                          {project.description_zh && (
                            <p className="font-mono text-xs mt-1 text-[color:var(--muted)] line-clamp-2">{project.description_zh}</p>
                          )}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
                {results.tools.length > 0 && (
                  <div>
                    <h3 className="font-mono text-xs mb-2 text-[color:var(--muted)]">工具</h3>
                    <div className="space-y-2">
                      {results.tools.map(tool => (
                        <Link key={tool.id} href={tool._builtin ? getToolPath(tool.id) : (tool.link || '/tools')} onClick={onClose}
                          className="block p-3 rounded transition-colors hover:opacity-70"
                          style={{ backgroundColor: 'var(--border)' }}>
                          <p className="font-mono text-sm text-[color:var(--fg)]">{tool.name_zh}</p>
                          {tool.description_zh && (
                            <p className="font-mono text-xs mt-1 text-[color:var(--muted)] line-clamp-2">{tool.description_zh}</p>
                          )}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
                {results.novels.length > 0 && (
                  <div>
                    <h3 className="font-mono text-xs mb-2 text-[color:var(--muted)]">小说</h3>
                    <div className="space-y-2">
                      {results.novels.map(novel => (
                        <Link key={novel.id}
                          href={getLibraryPath(novel.chapters?.[0]?.id)}
                          onClick={onClose}
                          className="block p-3 rounded transition-colors hover:opacity-70"
                          style={{ backgroundColor: 'var(--border)' }}>
                          <p className="font-mono text-sm text-[color:var(--fg)]">{novel.title_zh}</p>
                          {novel.description_zh && (
                            <p className="font-mono text-xs mt-1 text-[color:var(--muted)] line-clamp-2">{novel.description_zh}</p>
                          )}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
                {results.pages.length > 0 && (
                  <div>
                    <h3 className="font-mono text-xs mb-2 text-[color:var(--muted)]">游戏</h3>
                    <div className="space-y-2">
                      {results.pages.map(page => (
                        <Link key={page.key} href={page.path} onClick={onClose}
                          className="block p-3 rounded transition-colors hover:opacity-70"
                          style={{ backgroundColor: 'var(--border)' }}>
                          <p className="font-mono text-sm text-[color:var(--fg)]">{page.label_zh}</p>
                          {page.description_zh && (
                            <p className="font-mono text-xs mt-1 text-[color:var(--muted)]">{page.description_zh}</p>
                          )}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
