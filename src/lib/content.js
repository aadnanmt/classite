// content collection helper
import { getCollection, render } from 'astro:content'

/** @type {Promise<any> | null} */
let configPromise = null

/**
 * get singleton config (e.g. config.yaml)
 * cached after first call (skip in dev so hot-reload works)
 * @returns {Promise<any>}
 */
export const getConfig = async () => {
  const isDev = import.meta.env.DEV
  if (!isDev && configPromise) return configPromise
  const promise = (async () => {
    const entries = await getCollection('config')
    const entry = entries[0]
    if (!entry) {
      // fallback for DX: avoid hard failure during dev if config not configured
      return {
        site: {
          name: '',
          description: '',
          repoUrl: '',
          igUrl: '',
          notice: { enabled: false, text: '' },
          backToTop: 'Ke Atas',
          backToPrev: 'Kembali',
        },
        hero: {
          title: '',
          highlight: '',
          description: '',
          image: '',
          imageAlt: '',
          placeholder: '',
          primaryCta: { label: '', href: '' },
          secondaryCta: { label: '', href: '', target: '' },
        },
        nav: { links: [] },
        index: {
          pageTitle: '',
          gallery: {
            section: { title: '', subtitle: '' },
            limit: 3,
            seeMoreLabel: '',
            seeMoreHref: '/gallery',
          },
          members: { limit: 5, seeMoreLabel: '', seeMoreHref: '/stories' },
        },
        messages: {
          turnstile: { enabled: false },
          responses: {
            empty: '',
            tooLong: '',
            verifyFailed: '',
            dbDown: '',
            saveFailed: '',
            success: '',
            fetchFailed: '',
          },
          page: { title: '', description: '' },
          header: { title: '', highlight: '', description: '' },
          form: {
            label: '',
            placeholder: '',
            maxLength: 500,
            submitLabel: '',
            sendingText: '',
            emptyState: '',
          },
        },
        about: {
          page: { title: '', description: '' },
          stats: [],
          header: { title: '', highlight: '', description: '' },
          fallback: { title: '', description: '', heroImage: '', heroAlt: '' },
        },
        gallery: {
          page: { title: '', description: '' },
          header: { title: '', highlight: '', description: '' },
          emptyState: '',
          fallback: { title: '', caption: '', image: '', date: '' },
        },
        members: {
          section: { title: '', subtitle: '' },
          emptyState: '',
          fallback: { quote: '', name: '', role: '' },
        },
        stories: {
          page: { title: '', description: '' },
          header: { title: '', highlight: '', description: '' },
          emptyState: '',
        },
        cta: {
          title: '',
          description: '',
          buttonLabel: '',
          buttonHref: '/messages',
          buttonTarget: undefined,
        },
        notFound: { title: '404', description: '', ctaLabel: '', ctaHref: '/' },
      }
    }
    return entry.data
  })()
  if (!isDev) configPromise = promise
  return promise
}

/**
 * get single entry from singleton collection (e.g. about)
 * @param {'about'} collection
 * @returns {Promise<{ data: any; Content: any }>}
 */
export const getSingleton = async (collection) => {
  const entries = await getCollection(collection)
  const entry = entries[0]
  if (!entry) {
    // fallback for DX:
    // avoid hard failure during dev if content not configure
    const config = await getConfig()
    const fb = config.about?.fallback ?? {
      title: '',
      description: '',
      heroImage: '',
      heroAlt: '',
    }
    return {
      data: {
        title: fb.title,
        description: fb.description,
        heroImage: fb.heroImage,
        heroAlt: fb.heroAlt,
      },
      Content: '<p class="text-center py-8">Kontennya belum siap tampil, nih</p>',
    }
  }
  const { Content } = await render(entry)
  return { data: entry.data, Content }
}

/**
 * get multiple entries sorted by date descending
 * @param {'gallery'} collection
 * @returns {Promise<any[]>}
 */
export const getByDateDesc = async (collection) => {
  const entries = await getCollection(collection)
  return [...entries].sort((a, b) => {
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
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('id-ID', { dateStyle: style })
}
