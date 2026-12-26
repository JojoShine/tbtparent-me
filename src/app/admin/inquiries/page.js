'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { MailOpen, ArrowUpRight } from 'lucide-react'
import { apiGet } from '@/lib/admin-utils'

export default function Inquiries() {
  const [messages, setMessages] = useState([])
  const [more, setMore] = useState(false)
  const [status, setStatus] = useState('正在读取…')

  function load(before) {
    apiGet('/api/inquiries' + (before ? '?before=' + before : '')).then(data => {
      setMessages(previous => before ? [...previous, ...data.messages] : data.messages)
      setMore(data.more)
      setStatus('')
    }).catch(() => setStatus('读取失败，请重试'))
  }

  useEffect(() => { load() }, [])

  return <section className="admin-inbox">
    <header className="admin-heading">
      <h1>项目留言</h1>
      <Link href="/services#message">查看留言入口 <ArrowUpRight size={16} /></Link>
    </header>
    {messages.map(item => <article key={item.id}>
      <header>
        <strong>{item.contact || '未留联系方式'}</strong>
        <time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString('zh-CN')}</time>
      </header>
      <p>{item.message}</p>
    </article>)}
    <div role="status">
      {status || (!messages.length && <div className="admin-empty">
        <MailOpen size={36} strokeWidth={1.4} />
        <p>暂时没有项目留言</p>
      </div>)}
    </div>
    {(more || status.startsWith('读取失败')) && <button className="underline mt-4" disabled={status === '正在读取…'}
      onClick={() => { setStatus('正在读取…'); load(messages.at(-1)?.id) }}>{status ? '重试' : '查看更多'}</button>}
  </section>
}
