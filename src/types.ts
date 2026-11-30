export interface PageProps {
  title?: string
  description?: string
  ogImage?: string
  type?: 'website' | 'article'
  jsonLd?: Record<string, unknown>[]
  noindex?: boolean
}

export type BrutalVariant = 'primary' | 'ghost'

export interface Link {
  label: string
  href: string
  target?: string
}
