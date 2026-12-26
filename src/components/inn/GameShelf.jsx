'use client'

import { useSyncExternalStore } from 'react'
import Artwork from './Artwork'
import Link from 'next/link'
import { useLang } from '@/hooks/useLang'
import { ArrowUpRight } from 'lucide-react'

const GAMES = [
  {
    id: 'idiom',
    href: '/game/idiom',
    title_zh: '成语闯关',
    title_en: 'Idiom Quest',
    desc_zh: '根据拼音线索猜出四字成语，最多8次机会',
    desc_en: 'Guess the 4-character idiom from pinyin clues, max 8 attempts',
    limit_zh: '每日 3 题',
    limit_en: '3/day',
    dailyKey: 'idiom-game-stats-daily',
    action_zh: '已答',
    maxDaily: 3,
  },
  {
    id: 'takuzu',
    href: '/game/takuzu',
    title_zh: 'XXOO',
    title_en: 'Takuzu',
    desc_zh: '填满棋盘，遵守三条规则：数量均分、无三连、无重复',
    desc_en: 'Fill the board: equal X/O, no 3-in-a-row, no duplicate lines',
    limit_zh: '每阵列每日 3 局',
    limit_en: '3/size/day',
    dailyKey: 'takuzu-daily',
    action_zh: '已通关',
    maxDaily: 15, // 5 sizes * 3
  },
  {
    id: 'guess-number',
    href: '/game/guess-number',
    title_zh: '猜数字',
    title_en: 'Guess Number',
    desc_zh: '猜出系统生成的无重复数字，反馈xAyB提示',
    desc_en: 'Guess secret number with xAyB feedback (A=position, B=digit)',
    limit_zh: '每阵列每日 1 局',
    limit_en: '1/size/day',
    dailyKey: 'guess-number-daily',
    action_zh: '已通关',
    maxDaily: 3, // 3 sizes * 1
  },
]

function subscribe(update) {
  const day = 86400000
  const reset = setTimeout(update, day - Date.now() % day)
  window.addEventListener('storage', update)
  window.addEventListener('pageshow', update)
  return () => {
    clearTimeout(reset)
    window.removeEventListener('storage', update)
    window.removeEventListener('pageshow', update)
  }
}

function dailyCount(key) {
  try {
    const stats = JSON.parse(localStorage.getItem(key))
    if (stats?.date !== new Date().toISOString().slice(0, 10)) return 0
    return stats.counts ? Object.values(stats.counts).reduce((a, b) => a + b, 0) : stats.count || 0
  } catch {
    return 0
  }
}

function GameDaily({ game, zh }) {
  const count = useSyncExternalStore(subscribe, () => dailyCount(game.dailyKey), () => 0)
  return <div className="inn-daily">
    <span>{zh ? game.limit_zh : game.limit_en}</span>
    <span className="inn-daily-progress">
      <span>{zh ? '今日' + game.action_zh : 'Today'} {count} / {game.maxDaily}</span>
      {count >= game.maxDaily && <time><Countdown /></time>}
    </span>
  </div>
}

// Match the UTC dates used by all three games.
function subscribeClock(update) {
  const timer = setInterval(update, 1000)
  return () => clearInterval(timer)
}

function Countdown() {
  const seconds = useSyncExternalStore(subscribeClock, () => 86400 - Math.floor(Date.now() / 1000) % 86400, () => 0)
  return new Date(seconds * 1000).toISOString().slice(11, 19)
}

export default function GameShelf({ compact = false }) {
  const { lang } = useLang()
  const zh = lang === 'zh'
  return <section className="inn-games">
    <div className="inn-section">
      {compact ? <h2>{zh ? '客栈游戏角' : 'Game corner'}</h2> : <h1>{zh ? '客栈游戏角' : 'Game corner'}</h1>}
      <Link href={compact ? '/game' : '/library'}>{compact ? (zh ? '全部游戏 ↗' : 'All games ↗') : (zh ? '返回创作空间 ↗' : 'Stories & Games ↗')}</Link>
    </div>
    <div className="inn-grid">
      {GAMES.map(game => (
        <Link href={game.href} key={game.id}>
          <div className="inn-preview"><Artwork name={game.id} /></div>
          <div className="inn-caption">
            <strong>{zh ? game.title_zh : game.title_en}</strong>
            <span>{zh ? '开始游戏' : 'Play'} <ArrowUpRight /></span>
          </div>
          {!compact && <>
            <p>{zh ? game.desc_zh : game.desc_en}</p>
            <GameDaily game={game} zh={zh} />
          </>}
        </Link>
      ))}
    </div>
  </section>
}
