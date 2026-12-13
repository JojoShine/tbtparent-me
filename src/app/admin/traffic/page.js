'use client'

import { useEffect, useState } from 'react'
import { visitDate } from '@/lib/traffic'
import TrafficDatePicker from './TrafficDatePicker'

const table = 'w-full table-fixed text-sm text-right tabular-nums whitespace-nowrap [&_th]:h-8 [&_th]:font-medium [&_th]:text-[var(--muted)] [&_tr]:border-b [&_tr]:border-[var(--border)] [&_td]:h-11'
const nameCell = 'truncate pr-3 text-left'

export default function TrafficPage() {
  const [date, setDate] = useState(visitDate)
  const [report, setReport] = useState(null)
  useEffect(() => {
    let active = true
    fetch('/api/admin/traffic?date=' + date, {
      headers: { Authorization: 'Bearer ' + localStorage.getItem('admin_token') },
      cache: 'no-store',
    }).then(response => {
      if (!response.ok) throw new Error()
      return response.json()
    }).then(data => {
      if (active) setReport(data)
    }).catch(() => { if (active) setReport({ date, error: true }) })
    return () => { active = false }
  }, [date])

  return <section className="max-w-6xl">
    <header className="flex items-center justify-between gap-4 flex-wrap">
      <h1 className="text-2xl font-bold">访问统计</h1>
      <TrafficDatePicker value={date} onChange={setDate} />
    </header>
    <p className="my-4 text-sm text-[var(--muted)]">按北京时间统计。访客按浏览器每日去重，浏览量按页面打开次数计算。疑似机器和内部访问单独列出。</p>
    {report?.date !== date ? <p>正在读取统计…</p> : report.error ? <p role="alert">读取失败，请刷新重试。</p> : <>
      <dl className="grid grid-cols-2 lg:grid-cols-4 gap-6 py-6 border-y border-[var(--border)]">
        {Object.entries({ '访客估计（人次）': report.visitors, '有效浏览量': report.counts.visitor,
          '疑似机器浏览量': report.counts.bot, '内部浏览量': report.counts.internal }).map(([name, value]) =>
          <div key={name}><dt className="text-sm text-[var(--muted)]">{name}</dt>
            <dd className="font-mono text-3xl mt-2">{value ?? 0}</dd></div>)}
      </dl>
      {!report.pages.length ? <p className="my-8">当天暂无有效浏览明细。历史访客总数保留，明细从功能上线后开始记录。</p> :
        <div className="grid xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-10 mt-10">
          <section className="overflow-auto">
            <h2 className="text-lg font-bold mb-4">热门页面</h2>
            <table aria-label="热门页面" className={table + ' min-w-[440px]'}>
              <thead><tr><th className="text-left">页面</th><th className="w-[14%]">浏览量</th><th className="w-[20%]">平均停留</th><th className="w-[16%]">时长样本</th></tr></thead>
              <tbody>{report.pages.map(row => <tr key={row.path}>
                <td className={nameCell + ' font-mono'} title={row.path}>{row.path}</td><td>{row._count._all}</td>
                <td>{row._avg.activeMs === null ? '—' : (row._avg.activeMs / 1000).toFixed(1) + ' 秒'}</td>
                <td>{row._count.activeMs}</td></tr>)}</tbody>
            </table>
            <p className="text-xs text-[var(--muted)] mt-4">仅统计页面可见时间，切换页面或标签后回传。未回传的浏览不参与平均。</p>
          </section>
          <section>
            <h2 className="text-lg font-bold mb-4">访问来源</h2>
            <table aria-label="访问来源" className={table}>
              <thead><tr><th className="text-left">来源</th><th className="w-20">浏览量</th></tr></thead>
              <tbody>{report.sources.map(row => <tr key={row.source}>
                <td className={nameCell} title={row.source}>
                  {row.source === 'direct' ? '直接访问或未知' : row.source === 'site' ? '站内来源' : row.source}
                </td>
                <td>{row._count}</td>
              </tr>)}</tbody>
            </table>
          </section>
        </div>}
    </>}
  </section>
}
