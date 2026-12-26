'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { Suspense, useState, useEffect } from 'react'
import { useLang } from '@/hooks/useLang'
import { recordVisit, trackDuration } from '@/lib/visit-stats-client'

function VisitTracker({ setStats }) {
  const pathname = usePathname()
  const app = useSearchParams().get('open')
  const page = app ? pathname + '?open=' + app : pathname

  useEffect(() => {
    let active = true
    const registration = recordVisit(page)
    const stop = trackDuration(registration)
    registration.then(data => {
      if (active) setStats(data)
    }).catch(() => {})
    return () => { active = false; stop() }
  }, [page, setStats])
  return null
}

export default function Footer() {
  const { lang } = useLang()
  const [stats, setStats] = useState(null)

  return (
    <footer className="inn-footer">
      <Suspense fallback={null}><VisitTracker setStats={setStats} /></Suspense>
      {stats && <div className="inn-visits">
        <span>{lang === 'zh' ? '今日访客' : 'Visitors today'} <b>{stats.todayCount}</b></span>
        <span>{lang === 'zh' ? '累计访问人次' : 'Total daily visits'} <b>{stats.total}</b></span>
      </div>}
      <div className="inn-credits">
        <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer" className="hover:opacity-70">
          苏ICP备2023047566号-2
        </a>
        <span>&copy; 2025–present tbtparent.me</span>
      </div>
    </footer>
  )
}
