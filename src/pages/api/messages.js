import { pipeline } from '../../lib/turso.js'
import { verifyTurnstile } from '../../lib/turnstile.js'
import { renderMessageArticle, esc } from '../../lib/ui.js'
import { getConfig } from '../../lib/content.js'

const config = await getConfig()
const MAX_LENGTH = config.messages.form.maxLength
const responses = config.messages.responses

/**
 * Create standard HTML fragment response for htmx
 * Always returns 200 because htmx only swap on 2xx; failures in content
 * Text auto-escape to prevent XSS
 * @param {string} text - message text to display
 * @param {boolean} ok - whether operation succeeded
 * @returns {Response} HTML fragment response with appropriate styling
 */
const fragment = (text, ok) =>
  new Response(
    `<div class="p-3 text-center text-sm font-bold ${ok ? 'bg-primary' : 'bg-accent'}">${esc(text)}</div>`,
    {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        ...(ok && { 'HX-Trigger': 'messages-refresh' }),
      },
    },
  )

/**
 * Create list-item response for #message-list <ul> (htmx swaps into it)
 * Always returns 200 because htmx only swaps on 2xx; failures conveyed in content
 * Error rows render muted (not bold) so they read as a system notice,
 * not as a message from the list.
 * @param {string} text - message text to display
 * @param {boolean} [isError] - render as muted error notice
 * @returns {Response} HTML fragment response
 */
const listFragment = (text, isError = false) =>
  new Response(
    `<li class="px-4 py-3 text-sm ${isError ? 'text-gray-500' : 'font-bold'}">${esc(text)}</li>`,
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  )

/**
 * Handle anonymous message
 * Validate input, verify Turnstile, store message in Turso
 * @param {import('astro').APIContext} context - Astro API context
 * @returns {Promise<Response>} HTML fragment response
 */
export const POST = async ({ request }) => {
  const form = await request.formData().catch(() => null)
  if (!form) return fragment(responses.empty, false)

  const messageVal = form.get('message')
  const text = typeof messageVal === 'string' ? messageVal.trim() : ''
  const turnstileVal = form.get('cf-turnstile-response')
  const turnstileToken = typeof turnstileVal === 'string' ? turnstileVal : ''

  if (!text) return fragment(responses.empty, false)
  if (text.length > MAX_LENGTH)
    return fragment(responses.tooLong.replace('{max}', String(MAX_LENGTH)), false)

  // fail fast: reject bad tokens before DB call
  if (config.messages.turnstile.enabled) {
    const turnstile = await verifyTurnstile(turnstileToken || '')
    if (!turnstile.ok) {
      console.error('[message] turnstile failed:', turnstile.reason)
      return fragment(responses.verifyFailed, false)
    }
  }

  const saved = await pipeline('INSERT INTO messages (body) VALUES (?)', [
    { type: 'text', value: text },
  ])
  if (!saved.ok) {
    return fragment(saved.why === 'creds' ? responses.dbDown : responses.saveFailed, false)
  }
  return fragment(responses.success, true)
}

/**
 * Retrieves latest 50 messages for display
 * @returns {Promise<Response>} HTML fragment with message list
 */
export const GET = async () => {
  const res = await pipeline('SELECT body, created_at FROM messages ORDER BY id DESC LIMIT 50')
  if (!res.ok) return listFragment(responses.fetchFailed, true)
  if (res.rows.length === 0) return listFragment(config.messages.form.emptyState)

  const html = res.rows.map(renderMessageArticle).join('')
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}
