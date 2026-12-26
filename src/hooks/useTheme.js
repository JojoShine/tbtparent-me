'use client'

import { useSyncExternalStore } from 'react'

const query = '(prefers-color-scheme: dark)'
const listeners = new Set()
let media, timer, temporary

function nextSwitch() {
  const now = new Date()
  const hour = now.getHours()
  return now.setHours(hour < 7 ? 7 : hour < 20 ? 20 : 31, 0, 0, 0)
}

function preference() {
  let value = temporary
  if (!value) {
    try {
      value = { mode: localStorage.getItem('theme'), until: Number(localStorage.getItem('themeUntil')) }
    } catch { return 'auto' }
  }
  return value.mode === 'system' || value.until > Date.now() ? value.mode : 'auto'
}

function snapshot() {
  const mode = preference()
  const hour = new Date().getHours()
  const dark = mode === 'system' ? matchMedia(query).matches
    : mode === 'auto' ? hour >= 20 || hour < 7 : mode === 'dark'
  return mode + (dark ? ':dark' : ':light')
}

function refresh() {
  clearTimeout(timer)
  timer = setTimeout(refresh, nextSwitch() - Date.now())
  document.documentElement.classList.toggle('dark', snapshot().endsWith(':dark'))
  listeners.forEach(update => update())
}

function subscribe(update) {
  listeners.add(update)
  if (listeners.size === 1) {
    media = matchMedia(query)
    media.addEventListener('change', refresh)
    window.addEventListener('storage', refresh)
    document.addEventListener('visibilitychange', refresh)
    refresh()
  }
  return () => {
    listeners.delete(update)
    if (listeners.size) return
    clearTimeout(timer)
    media.removeEventListener('change', refresh)
    window.removeEventListener('storage', refresh)
    document.removeEventListener('visibilitychange', refresh)
  }
}

function setTheme(mode) {
  const until = mode === 'light' || mode === 'dark' ? nextSwitch() : 0
  try {
    localStorage.setItem('theme', mode)
    localStorage.setItem('themeUntil', String(until))
    temporary = undefined
  } catch {
    temporary = { mode, until }
  }
  refresh()
}

export function useTheme() {
  const state = useSyncExternalStore(subscribe, snapshot, () => '')
  const [mode, theme = 'light'] = state.split(':')
  const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light')
  return { theme, mode, toggleTheme, setTheme, mounted: !!state }
}
