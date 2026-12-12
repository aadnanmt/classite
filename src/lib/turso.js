// Turso /v2/pipeline helper, one round-trip per call
import { getSecret } from 'astro:env/server'

/**
 * turso cell format: { type: 'text'|'integer'|'real'|'null', value: any }
 * not raw scalar, must extract .value
 * @typedef {{ type?: string; value?: unknown }} Cell
 */

/**
 * pipeline result
 * @typedef {{
 *   ok: true;
 *   rows: Cell[][];
 * } | {
 *   ok: false;
 *   why: 'creds' | 'http' | 'protocol' | 'db';
 *   detail?: unknown;
 * }} PipeResult
 */

const TIMEOUT_MS = 10000
const RETRY_DELAY_MS = 500
const RETRYABLE_WHY = new Set(['http', 'db'])

/** @returns {{ base: string; token: string } | null} */
function getCredentials() {
  const url = getSecret('TURSO_DB_URL')
  const token = getSecret('TURSO_TOKEN')
  if (!url || !token) return null
  // no cache: rotated secrets must take effect without a redeploy
  // libsql:// is only libSQL SDK scheme, fetch speak http/https
  const base = url.startsWith('libsql://')
    ? url.replace(/^libsql:\/\//, 'https://').replace(/\/+$/, '')
    : url.replace(/\/+$/, '')
  return { base, token }
}

/**
 * exec SQL via Turso /v2/pipeline with one retry on transient errors
 * @param {string} sql
 * @param {Cell[]} [args]
 * @returns {Promise<PipeResult>}
 */
export const pipeline = async (sql, args = []) => {
  const creds = getCredentials()
  if (!creds) return { ok: false, why: 'creds' }

  let attempt = 0
  while (true) {
    try {
      const res = await fetch(`${creds.base}/v2/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${creds.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requests: [
            { type: 'execute', stmt: args.length > 0 ? { sql, args } : { sql } },
            { type: 'close' },
          ],
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })

      const data = await res.json().catch(() => null)
      const first = data?.results?.[0]

      // HTTP error (network, 5xx, etc)
      if (!res.ok) {
        console.error('[turso] http error:', res.status, data)
        /** @type {PipeResult} */
        const result = { ok: false, why: 'http', detail: { status: res.status, body: data } }
        if (attempt === 0 && RETRYABLE_WHY.has('http')) {
          attempt++
          await new Promise((r) => setTimeout(r, RETRY_DELAY_MS))
          continue
        }
        return result
      }

      // protocol error: 200 but turso return error in results[0] — NOT retryable
      if (first?.type !== 'ok') {
        console.error('[turso] protocol error:', first?.response)
        return { ok: false, why: 'protocol', detail: first?.response }
      }

      // success - rows is Cell[][]
      return { ok: true, rows: first?.response?.result?.rows ?? [] }
    } catch (e) {
      console.error('[turso] fetch failed:', e)
      /** @type {PipeResult} */
      const result = { ok: false, why: 'db', detail: String(e) }
      if (attempt === 0 && RETRYABLE_WHY.has('db')) {
        attempt++
        await new Promise((r) => setTimeout(r, RETRY_DELAY_MS))
        continue
      }
      return result
    }
  }
}
