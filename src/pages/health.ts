import type { APIRoute } from 'astro'

export const GET: APIRoute = ({ site }) => {
  return new Response(
    JSON.stringify({
      status: 'ok',
      site,
      timestamp: new Date().toISOString(),
    }),
    {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
    },
  )
}
