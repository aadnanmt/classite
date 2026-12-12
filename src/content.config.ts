import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'zod'

const config = defineCollection({
  loader: glob({ pattern: 'config.yaml', base: 'src/content' }),
  schema: z.object({
    site: z.object({
      name: z.string(),
      description: z.string(),
      repoUrl: z.string(),
      igUrl: z.string(),
      ogImage: z.string(),
      notice: z.object({
        enabled: z.boolean(),
        text: z.string(),
      }),
      backToTop: z.string(),
      backToPrev: z.string(),
    }),
    hero: z.object({
      title: z.string(),
      highlight: z.string(),
      description: z.string(),
      image: z.string(),
      imageAlt: z.string(),
      placeholder: z.string(),
      primaryCta: z.object({
        label: z.string(),
        href: z.string(),
      }),
      secondaryCta: z.object({
        label: z.string(),
        href: z.string(),
        target: z.string().optional(),
      }),
    }),
    nav: z.object({
      links: z.array(
        z.object({
          label: z.string(),
          href: z.string(),
        }),
      ),
    }),
    index: z.object({
      pageTitle: z.string(),
      gallery: z.object({
        section: z.object({
          title: z.string(),
          subtitle: z.string(),
        }),
        limit: z.number(),
        seeMoreLabel: z.string(),
        seeMoreHref: z.string(),
      }),
      members: z.object({
        limit: z.number(),
        seeMoreLabel: z.string(),
        seeMoreHref: z.string(),
      }),
    }),
    messages: z.object({
      turnstile: z.object({
        enabled: z.boolean(),
      }),
      responses: z.object({
        empty: z.string(),
        tooLong: z.string(),
        verifyFailed: z.string(),
        dbDown: z.string(),
        saveFailed: z.string(),
        success: z.string(),
        fetchFailed: z.string(),
      }),
      page: z.object({
        title: z.string(),
        description: z.string(),
      }),
      header: z.object({
        title: z.string(),
        highlight: z.string(),
        description: z.string(),
      }),
      form: z.object({
        label: z.string(),
        placeholder: z.string(),
        maxLength: z.number(),
        submitLabel: z.string(),
        sendingText: z.string(),
        emptyState: z.string(),
      }),
    }),
    about: z.object({
      page: z.object({
        title: z.string(),
        description: z.string(),
      }),
      stats: z.array(
        z.object({
          value: z.string(),
          label: z.string(),
        }),
      ),
      header: z.object({
        title: z.string(),
        highlight: z.string(),
        description: z.string(),
      }),
      fallback: z.object({
        title: z.string(),
        description: z.string(),
        heroImage: z.string(),
        heroAlt: z.string(),
      }),
    }),
    gallery: z.object({
      page: z.object({
        title: z.string(),
        description: z.string(),
      }),
      header: z.object({
        title: z.string(),
        highlight: z.string(),
        description: z.string(),
      }),
      emptyState: z.string(),
      fallback: z.object({
        title: z.string(),
        caption: z.string(),
        image: z.string(),
        date: z.string(),
      }),
    }),
    members: z.object({
      section: z.object({
        title: z.string(),
        subtitle: z.string(),
      }),
      emptyState: z.string(),
      fallback: z.object({
        quote: z.string(),
        name: z.string(),
        role: z.string(),
      }),
    }),
    stories: z.object({
      page: z.object({
        title: z.string(),
        description: z.string(),
      }),
      header: z.object({
        title: z.string(),
        highlight: z.string(),
        description: z.string(),
      }),
      emptyState: z.string(),
    }),
    cta: z.object({
      title: z.string(),
      description: z.string(),
      buttonLabel: z.string(),
      buttonHref: z.string(),
      buttonTarget: z.string().optional(),
    }),
    notFound: z.object({
      title: z.string(),
      description: z.string(),
      ctaLabel: z.string(),
      ctaHref: z.string(),
    }),
  }),
})

const about = defineCollection({
  loader: glob({ pattern: '**/*.md', base: 'src/content/about' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    heroImage: z.string().optional(),
  }),
})

const gallery = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: 'src/content/gallery' }),
  schema: z.object({
    title: z.string(),
    caption: z.string().optional(),
    image: z.string(),
    date: z.string().optional(),
  }),
})

const members = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: 'src/content/members' }),
  schema: z.object({
    quote: z.string(),
    name: z.string(),
    role: z.string(),
    image: z.string().optional(),
  }),
})

export const collections = { config, about, gallery, members }
