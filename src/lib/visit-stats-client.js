const pending = new Map()

function visitHeaders() {
  const headers = {}
  if (typeof window === 'undefined') return headers
  if (navigator.webdriver) headers['X-Automation'] = '1'
  try {
    if (localStorage.getItem('admin_token')) headers['X-Internal'] = '1'
  } catch { /* Storage may be blocked. */ }
  if (document.referrer) headers['X-Source'] = new URL(document.referrer).hostname
  return headers
}

// Share registration across overlapping mounts, but keep different pages separate.
export function recordVisit(page = '/') {
  if (!pending.has(page)) {
    const registration = fetch('/api/visits', {
      method: 'POST', cache: 'no-store', headers: visitHeaders(),
    }).then(async response => {
      if (!response.ok) throw new Error('Visit statistics unavailable')
      const data = await response.json()
      if (data.error || !Number.isInteger(data.todayCount) || data.todayCount < 0
        || !Number.isInteger(data.total) || data.total < 0) {
        throw new Error('Invalid visit statistics')
      }
      return data
    }).finally(() => pending.delete(page))
    pending.set(page, registration)
  }
  return pending.get(page)
}

export function trackDuration(registration) {
  let start = document.hidden ? null : performance.now()
  let elapsed = 0
  function pause() {
    if (start === null) return
    elapsed += performance.now() - start
    start = null
    const activeMs = Math.min(86400000, Math.round(elapsed))
    registration.then(({ viewId }) => {
      if (!viewId) return
      return fetch('/api/visits', {
        method: 'PATCH', keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ viewId, activeMs }),
      })
    }).catch(() => {})
  }
  function resume() {
    if (!document.hidden && start === null) start = performance.now()
  }
  function visibility() {
    if (document.hidden) pause()
    else resume()
  }
  document.addEventListener('visibilitychange', visibility)
  window.addEventListener('pagehide', pause)
  window.addEventListener('pageshow', resume)
  return () => {
    pause()
    document.removeEventListener('visibilitychange', visibility)
    window.removeEventListener('pagehide', pause)
    window.removeEventListener('pageshow', resume)
  }
}
