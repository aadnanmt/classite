// content collection helper
import { getCollection, render } from 'astro:content'

/**
 * get single entry from singleton collection (e.g. about)
 * @param {'about'} collection
 * @returns {Promise<{ data: any; Content: any }>}
 */
export const getSingleton = async (collection) => {
  const entries = await getCollection(collection)
  const entry = entries[0]
  if (!entry) {
    /**fallback for DX:
     * avoid hard failure during dev if content not configure
     */
    return {
      data: { title: 'Bentar, belum diseting apa apa nih', description: 'Isi koleksimu dulu yuk!' },
      Content: '<p class="text-center py-8">Kontennya belum siap tampil, nih</p>',
    }
  }
  const { Content } = await render(entry)
  return { data: entry.data, Content }
}

/**
 * get multiple entries sorted by day order
 * @param {'schedule'} collection
 * @returns {Promise<any[]>}
 */
export const getByDayOrder = async (collection) => {
  const entries = await getCollection(collection)
  const DAY_ORDER = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']
  return entries.sort((a, b) => DAY_ORDER.indexOf(a.data.day) - DAY_ORDER.indexOf(b.data.day))
}

/**
 * get multiple entries sorted by date descending
 * @param {'gallery'} collection
 * @returns {Promise<any[]>}
 */
export const getByDateDesc = async (collection) => {
  const entries = await getCollection(collection)
  return entries.sort((a, b) => {
    const dateA = a.data.date ? new Date(a.data.date).getTime() : 0
    const dateB = b.data.date ? new Date(b.data.date).getTime() : 0
    return dateB - dateA
  })
}

/**
 * format date to Indonesian locale
 * @param {string | Date} dateStr
 * @param {'short' | 'long'} style
 * @returns {string}
 */
export const formatDate = (dateStr, style = 'long') => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) return ''
  return date.toLocaleDateString('id-ID', { dateStyle: style })
}
