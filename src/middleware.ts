import { defineMiddleware } from 'astro:middleware'

export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next()

  const headers = new Headers(response.headers)

  // Security headers
  headers.set('X-Content-Type-Options', 'nosniff')
  headers.set('X-Frame-Options', 'DENY')
  headers.set('X-XSS-Protection', '1; mode=block')
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')

  // CSP
  // strict but allows inline styles/scripts for Astro/Tailwind/htmx.
  // Extra sources serve the Sveltia CMS admin at /admin:
  // unpkg = pinned JS bundle + on-demand chunks, cdn.jsdelivr.net = fonts,
  // blob: = HEIC decoder worker + image previews, api.github.com = git backend.
  // Sveltia CMS Additions Worker:
  const WORKER_URL = 'https://cms-auth.bynan.dev'
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://unpkg.com https://challenges.cloudflare.com",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data: https://cdn.jsdelivr.net",
    `connect-src 'self' https://unpkg.com https://api.github.com https://challenges.cloudflare.com ${WORKER_URL} wss://cms-auth.nlbs.workers.dev`,
    'frame-src https://challenges.cloudflare.com blob:',
    "worker-src 'self' blob:",
    "media-src 'self' blob:",
    "manifest-src 'self' blob:",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ')

  headers.set('Content-Security-Policy', csp)

  // HSTS (only in production via CF)
  if (context.request.url.startsWith('https://')) {
    headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload')
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
})
