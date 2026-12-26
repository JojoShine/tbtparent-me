'use client'

import { Fragment, useEffect, useState } from 'react'
import { ChevronDown, Send } from 'lucide-react'
import ServiceSketch from './ServiceSketch'
import { useLang } from '@/hooks/useLang'
import Contact from '@/components/inn/Contact'
import { services } from './services'

const steps = [
  ['聊清需求', 'Explore', '了解现状，明确要解决的问题。', 'Understand the situation and define the goal.'],
  ['定好范围', 'Plan', '确认工作范围、报价和验收标准。', 'Agree on scope, cost and acceptance criteria.'],
  ['分步实施', 'Implement', '按阶段核对结果，及时调整方案。', 'Review progress and adjust the plan together.'],
  ['验收交付', 'Deliver', '一起验证效果，交接成果与文档。', 'Verify the results and hand over documentation.'],
]

export default function ServicesPage() {
  const zh = useLang().lang === 'zh'
  const lang = zh ? 0 : 1
  const [expanded, setExpanded] = useState(null)

  useEffect(() => {
    if (expanded) document.getElementById('scope-' + expanded).scrollIntoView({ block: 'nearest' })
  }, [expanded])

  return <div className="inn-folio inn-services">
    <header>
      <h1>{zh ? '技术服务' : 'Services'}</h1>
      <a href="#message" className="inn-textlink inn-write">{zh ? '给我留言' : 'Leave a note'} ↓</a>
    </header>
    <div className="inn-capabilities">
      {services.map(({ type, title, intro, scope }) => {
        const open = expanded === type
        return <Fragment key={type}>
          <section>
            <ServiceSketch type={type} />
            <h2>{title[lang]}</h2>
            <p>{intro[lang]}</p>
            <button aria-expanded={open} aria-controls={'scope-' + type}
              onClick={() => setExpanded(open ? null : type)}>
              {zh ? (open ? '收起明细' : '服务明细') : (open ? 'Hide details' : 'View details')}
              <span className="sr-only"> {title[lang]}</span><ChevronDown size={16} />
            </button>
          </section>
          <dl id={'scope-' + type} className="inn-scope" hidden={!open} aria-label={title[lang]}>
            {scope.map(([cn, en, text, description]) => <div key={en}>
              <dt>{zh ? cn : en}</dt>
              <dd>{zh ? text : description}</dd>
            </div>)}
          </dl>
        </Fragment>
      })}
    </div>
    <div className="inn-offer">
      <section className="inn-promise">
        <h2>{zh ? '我的交付承诺' : 'My commitment'}</h2>
        <p>{zh ? '如果你对方案或交付质量不满意，' : 'If you’re unhappy with the proposal or the quality of the work, I offer'}</p>
        <strong>{zh ? '不限次修改' : 'Unlimited revisions'}</strong>
        <p>{zh ? '每一轮反馈都由我跟进，直到你满意。' : 'I’ll personally follow up on every round of feedback until you’re happy.'}</p>
        <div className="inn-steps">
          <h3>{zh ? '怎么合作' : 'How we work together'}</h3>
          <ol>{steps.map(([cn, en, text, description], i) => <li key={en}>
            <i>0{i + 1}</i><b>{zh ? cn : en}</b>
            <span>{zh ? text : description}</span>
          </li>)}</ol>
        </div>
      </section>
      <Letter zh={zh} />
    </div>
  </div>
}

function Letter({ zh }) {
  const [status, setStatus] = useState('')
  const [reply, setReply] = useState(false)

  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form))
    if (!data.message.trim()) {
      form.elements.message.value = ''
      form.reportValidity()
      return
    }
    setStatus('sending')
    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
      })
      if (response.status === 429) return setStatus('limit')
      if (!response.ok) throw new Error()
      setReply(!!data.contact.trim())
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

  return <section className="inn-letter" id="message">
    <h2>{zh ? '给我留个言' : 'Leave a note'}</h2>
    {status === 'sent' ? <div role="status">
      <h3>{zh ? '留言已收到，谢谢你。' : 'Thank you for your message.'}</h3>
      <p>{reply ? (zh ? '我会通过你留下的方式联系你。' : 'I’ll use the contact details you left.')
        : (zh ? '这次没有留下联系方式。如果需要回复，可以再写一封。' : 'Send another note with contact details if you’d like a reply.')}</p>
      <button className="inn-textlink" onClick={() => setStatus('')}>{zh ? '再写一封' : 'Write another note'} ↗</button>
    </div> : <form onSubmit={submit}>
      <label>{zh ? '想解决什么问题？' : 'What can I help with?'}
        <textarea required name="message" maxLength={2000} rows={4} placeholder={zh ? '简单说说你的想法，或是现在最想解决的问题。' : 'Tell me who will use it and what would make their day easier.'} />
      </label>
      <label>{zh ? '联系方式' : 'Contact'} <small>{zh ? '需要回复时请填写' : 'Optional, for replies'}</small>
        <input name="contact" maxLength={150} placeholder={zh ? '微信号或邮箱' : 'WeChat or email'} />
      </label>
      <p>{zh ? '留言仅我可见，请勿填写密码等敏感信息。' : 'Private to me. Please leave out sensitive details.'}</p>
      <button disabled={status === 'sending'} className="inn-cta">
        <Send size={17} />{status === 'sending' ? (zh ? '正在寄出…' : 'Sending…') : (zh ? '寄出留言' : 'Send note')}
      </button>
      {status === 'error' && <p role="alert">{zh ? '寄出失败，请重试或直接联系我。' : 'Please retry or contact me directly.'}</p>}
      {status === 'limit' && <p role="alert">{zh ? '今日留言已达上限，请直接联系我。' : 'Daily limit reached. Please contact me directly.'}</p>}
    </form>}
    <footer>{zh ? '想直接聊？' : 'Prefer a conversation?'} <Contact>{zh ? '微信或邮件' : 'WeChat or email'} ↗</Contact></footer>
  </section>
}
