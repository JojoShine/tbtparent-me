import { visitOrigin } from './visit-origin.js'

export function visitDate() {
  return new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

export async function trafficKind(headers, returning) {
  const ua = headers.get('user-agent') || ''
  if (!ua || /bot\b|crawler|spider|headless|lighthouse|playwright|puppeteer|selenium|curl\/|wget\/|python-requests|facebookexternalhit|slurp/i.test(ua)
    || headers.get('x-automation') === '1') return 'bot'
  if (headers.get('x-internal') === '1') return 'internal'
  if (returning) return 'visitor'
  const proof = headers.get('cookie')?.match(/(?:^|;\s*)visit_origin=([^;]+)/)?.[1]
  const timestamp = Number(proof?.split('.')[0])
  const age = Date.now() - timestamp
  if (!(age >= 0 && age <= 120000)) return 'bot'
  const expected = await visitOrigin(headers, timestamp)
  return proof === expected || proof === encodeURIComponent(expected) ? 'visitor' : 'bot'
}

export function pageInfo(headers) {
  let path = '/'
  let source = 'direct'
  try {
    const url = new URL(headers.get('referer'))
    if (url.host === headers.get('host')) {
      path = url.pathname.slice(0, 160)
      const app = url.searchParams.get('open')
      if (path === '/projects' && /^[a-z0-9-]{1,48}$/.test(app || '')) path += '?open=' + app
    }
  } catch { /* Missing referrer. */ }
  const ref = headers.get('x-source') || ''
  if (/^[a-z0-9.-]{1,253}$/i.test(ref)) source = /^(www\.)?tbtparent\.me$/i.test(ref) ? 'site' : ref.toLowerCase()
  return { path, source }
}
