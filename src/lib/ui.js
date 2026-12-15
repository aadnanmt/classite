// shared UI rendering helper

/**
 * HTML entity escape for user content drop to HTML
 * @param {unknown} s
 * @returns {string}
 */
export const esc = (s) => String(s).replace(/[&<>"'/]/g, (c) => `&#${c.charCodeAt(0)};`)

/**
 * render message article (use by GET /api/messages)
 * @param {Array<{ type?: string; value?: unknown }>} row - Turso row as Cell[]
 * @returns {string}
 */
export const renderMessageArticle = (row) => {
  const [bodyCell, createdCell] = row
  // inline cell(): extract scalar from turso cell
  /** @param {{ type?: string; value?: unknown } | null | undefined} cell */
  const getCellValue = (cell) => {
    if (!cell || cell.value === undefined) return ''
    return String(cell.value)
  }
  // inline fmt(): format SQLite datetime to WIB
  /** @param {unknown} ts */
  const fmtDate = (ts) => {
    const date = new Date(String(ts))
    if (Number.isNaN(date.getTime())) return ''
    return date.toLocaleString('id-ID', {
      timeZone: 'Asia/Jakarta',
      dateStyle: 'short',
      timeStyle: 'short',
    })
  }
  const body = getCellValue(bodyCell)
  const created = fmtDate(getCellValue(createdCell))
  return `<li class="px-4 py-3">
  <p class="whitespace-pre-wrap wrap-break-words text-sm">${esc(body)}</p>
  <time class="mt-1 block text-xs text-gray-500">${esc(created)}</time>
</li>`
}
