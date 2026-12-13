// Match the HTML request to its registration without storing the network address.
export async function visitOrigin(headers, timestamp = Date.now()) {
  const ip = headers.get('x-real-ip')
  if (!ip || !process.env.ADMIN_SECRET) return ''
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw', encoder.encode(process.env.ADMIN_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'],
  )
  const bytes = await crypto.subtle.sign('HMAC', key, encoder.encode(`page:${timestamp}:${ip}`))
  return timestamp + '.' + btoa(String.fromCharCode(...new Uint8Array(bytes)))
}

export function trackingEnabled(headers) {
  return process.env.VISIT_TRACKING === 'true' && process.env.NODE_ENV === 'production' &&
    /^(www\.)?tbtparent\.me$/i.test(headers.get('host') || '')
}
