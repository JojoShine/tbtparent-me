import { NextResponse } from 'next/server'
import { trackingEnabled, visitOrigin } from './lib/visit-origin'

export async function middleware(request) {
  const response = NextResponse.next()

  response.headers.set('X-Frame-Options', 'SAMEORIGIN')
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  response.headers.set(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-eval' 'wasm-unsafe-eval' 'unsafe-inline' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self' https: blob: data:; media-src 'self' https:; worker-src 'self' blob:; object-src 'none'; frame-src https://tbtparent.me;"
  )

  if (trackingEnabled(request.headers) && request.headers.get('accept')?.includes('text/html')
    && request.method === 'GET' && !request.nextUrl.pathname.startsWith('/api/')) {
    const origin = await visitOrigin(request.headers)
    if (origin) response.cookies.set('visit_origin', origin, {
      httpOnly: true, secure: true, sameSite: 'lax', maxAge: 120, path: '/api/visits',
    })
  }

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|assets|api/archive/files).*)'],
}
