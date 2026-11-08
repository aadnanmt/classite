import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'zod'

const about = defineCollection({
  loader: glob({ pattern: '**/*.md', base: 'src/content/about' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    heroImage: z.string().optional(),
  }),
})

const schedule = defineCollection({
  loader: glob({ pattern: '**/*.md', base: 'src/content/schedule' }),
  schema: z.object({
    title: z.string(),
    day: z.string(),
    time: z.string(),
    subject: z.string(),
    teacher: z.string().optional(),
    location: z.string().optional(),
  }),
})

const gallery = defineCollection({
  loader: glob({ pattern: '**/*.md', base: 'src/content/gallery' }),
  schema: z.object({
    title: z.string(),
    caption: z.string().optional(),
    image: z.string(),
    date: z.string().optional(),
  }),
})

const members = defineCollection({
  loader: glob({ pattern: '**/*.md', base: 'src/content/members' }),
  schema: z.object({
    quote: z.string(),
    name: z.string(),
    role: z.string(),
    image: z.string().optional(),
  }),
})

export const collections = { about, schedule, gallery, members }
