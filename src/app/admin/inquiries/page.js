'use client'

import { useEffect, useState } from 'react'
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

  return <section className="max-w-4xl">
    <h1 className="text-2xl font-bold mb-6">项目留言</h1>
    {messages.map(item => <article className="py-6 border-t border-[var(--border)] wrap-anywhere" key={item.id}>
      <div className="flex justify-between gap-4 flex-wrap">
        <strong>{item.contact || '未留联系方式'}</strong>
        <time className="text-sm text-[var(--muted)]">{new Date(item.createdAt).toLocaleString('zh-CN')}</time>
      </div>
      <p className="mt-3 whitespace-pre-wrap leading-7">{item.message}</p>
    </article>)}
    <p role="status">{status || (!messages.length && '暂时没有项目留言')}</p>
    {(more || status.startsWith('读取失败')) && <button className="underline mt-4" disabled={status === '正在读取…'}
      onClick={() => { setStatus('正在读取…'); load(messages.at(-1)?.id) }}>{status ? '重试' : '查看更多'}</button>}
  </section>
}
