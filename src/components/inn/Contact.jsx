'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Copy, Mail, X } from 'lucide-react'
import { useLang } from '@/hooks/useLang'

export function Popup({ title, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => {
    ref.current.showModal()
  }, [])
  return <dialog ref={ref} aria-label={title} className="inn-popup" onClose={onClose}
    onClick={e => { if (e.target === ref.current) ref.current.close() }}>
    <div>
      <button className="inn-close" aria-label="关闭" onClick={() => ref.current.close()}><X /></button>
      <h2>{title}</h2>
      {children}
    </div>
  </dialog>
}

export default function Contact({ children }) {
  const zh = useLang().lang === 'zh'
  const [open, setOpen] = useState(false)
  const [links, setLinks] = useState(null)
  const [copied, setCopied] = useState('')
  async function show() {
    setOpen(true)
    setCopied('')
    if (links?.length) return
    const data = await fetch('/api/social-links').then(r => r.json()).catch(() => [])
    setLinks(Array.isArray(data) ? data : [])
  }
  return <>
    <button className="inn-cta" onClick={show}>{children}</button>
    {open && <Popup title={zh ? '聊聊需求' : 'Get in touch'} onClose={() => setOpen(false)}>
      <p>{zh ? '告诉我你想做什么、给谁用，以及希望什么时候上线。' : 'Tell me about your idea, audience and timing.'}</p>
      <Link href="/services#message" onClick={() => setOpen(false)}>{zh ? '在线留言' : 'Leave a note'} ↗</Link>
      {!links && '…'}
      {links?.length === 0 && <a href="/about">{zh ? '查看联系方式' : 'Contact info'} ↗</a>}
      {links?.map(link => link.icon === 'wechat'
        ? <button key={link.id} onClick={async () => {
            try {
              await navigator.clipboard.writeText(link.name.split(/[:：]/).pop().trim())
              setCopied(zh ? '已复制' : 'Copied')
            } catch { setCopied(zh ? '请手动复制' : 'Copy manually') }
          }}><Copy size={18} />{link.name} {copied}</button>
        : <a key={link.id} href={link.url}><Mail size={18} />{link.name}</a>)}
    </Popup>}
  </>
}
