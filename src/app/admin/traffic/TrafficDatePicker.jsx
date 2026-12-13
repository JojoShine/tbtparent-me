'use client'

import { useRef, useState } from 'react'
import { Popover } from '@base-ui/react/popover'
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { visitDate } from '@/lib/traffic'

const weekdays = ['一', '二', '三', '四', '五', '六', '日']
const offsets = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
const button = 'rounded-md hover:bg-[var(--border)] disabled:opacity-25 disabled:pointer-events-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-1'

function dateKey(year, month, day) {
  return new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10)
}

export default function TrafficDatePicker({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const [cursor, setCursor] = useState(value)
  const focused = useRef(null)
  const today = visitDate()
  const yesterday = new Date(Date.parse(today) - 86400000).toISOString().slice(0, 10)
  const date = new Date(cursor)
  const year = date.getUTCFullYear()
  const month = date.getUTCMonth()
  const first = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()

  function choose(day) {
    onChange(day)
    setOpen(false)
  }

  function move(event) {
    const offset = offsets[event.key]
    if (!offset) return
    event.preventDefault()
    const next = dateKey(year, month, date.getUTCDate() + offset)
    if (next > today) return
    setCursor(next)
    requestAnimationFrame(() => focused.current?.focus())
  }

  return <Popover.Root open={open} onOpenChange={show => {
    if (show) setCursor(value)
    setOpen(show)
  }}>
    <Popover.Trigger aria-label={'统计日期 ' + value}
      className="inline-flex items-center gap-3 rounded-lg border border-[var(--border)] px-3 h-10 text-sm hover:border-[var(--muted)] data-[popup-open]:border-[var(--fg)]">
      <CalendarDays size={16} /><span className="font-mono">{value}</span>
      <ChevronDown size={15} className="text-[var(--muted)]" />
    </Popover.Trigger>
    <Popover.Portal>
      <Popover.Positioner align="end" sideOffset={8} className="z-30">
        <Popover.Popup aria-label="选择统计日期" initialFocus={focused}
          className="w-[304px] max-w-[calc(100vw-24px)] rounded-xl border border-[var(--border)] bg-[var(--bg)] text-[var(--fg)] p-4 text-sm shadow-xl">
          <div className="flex items-center justify-between mb-3">
            <button className={button + ' p-2'} aria-label="上个月" onClick={() => setCursor(dateKey(year, month - 1, 1))}><ChevronLeft size={16} /></button>
            <strong aria-live="polite">{year}年{month + 1}月</strong>
            <button className={button + ' p-2'} aria-label="下个月" disabled={dateKey(year, month + 1, 1) > today}
              onClick={() => setCursor(dateKey(year, month + 1, 1))}><ChevronRight size={16} /></button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center tabular-nums" onKeyDown={move}>
            {weekdays.map(label => <span className="text-xs text-[var(--muted)] py-1" key={label}>{label}</span>)}
            {Array.from({ length: days }, (_, i) => {
              const key = dateKey(year, month, i + 1)
              return <button key={key} style={i === 0 ? { gridColumnStart: first + 1 } : undefined}
                ref={cursor === key ? focused : null} tabIndex={cursor === key ? 0 : -1}
                aria-label={key} aria-pressed={key === value} aria-current={key === today ? 'date' : undefined}
                disabled={key > today} onClick={() => choose(key)}
                className={button + ' aspect-square aria-pressed:bg-[var(--fg)] aria-pressed:text-[var(--bg)] aria-[current=date]:ring-1 ring-inset ring-[var(--muted)]'}>
                {i + 1}
              </button>
            })}
          </div>
          <div className="mt-3 pt-3 border-t border-[var(--border)] flex justify-between">
            <button className={button + ' px-3 py-1.5'} onClick={() => choose(yesterday)}>昨天</button>
            <button className={button + ' px-3 py-1.5 font-semibold'} onClick={() => choose(today)}>今天</button>
          </div>
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>
}
