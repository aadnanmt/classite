import type { APIRoute } from 'astro'

// build time only
// Astro calls GET at build,
// saves output as static robots.txt (output on dist/robots.txt)
// yupp, no runtime cost
// this file never runs on server
export const GET: APIRoute = ({ site }) => {
  const robotsTxt = `
User-agent: *
Allow: /
Disallow: /admin
Disallow: /editor
Sitemap: ${new URL('sitemap-index.xml', site).href}
`.trim()
  return new Response(robotsTxt, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  })
}
