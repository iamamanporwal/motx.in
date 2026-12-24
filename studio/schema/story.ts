import { defineArrayMember, defineField, defineType, type ConditionalPropertyCallback, type ValidationContext } from 'sanity'

type Parent = { kind?: unknown } | undefined
const only = (...kinds: string[]): ConditionalPropertyCallback => ({ document }) => !kinds.includes(String((document as Parent)?.kind ?? ''))
const PATH = /^(\/[a-z0-9-]+)+$/
/** Artwork that ships with the website (public/img). */
const ARTWORK = ['b-hero', 'm-hero', 'm-fort', 'm-thali', 'hero', 'fort', 'fort2', 'village', 'beach', 'thali', 'thali2', 'escapes', 'team', 'singer', 'ganesh', 'misal', 'solkadhi', 'puranpoli', 'm-escapes', 'm-team', 'm-culture']

const MAX_MB = 5
/** Warns about pictures that waste storage and bandwidth or will look soft. Never blocks publishing. */
const checkPicture = async (value: unknown, ctx: ValidationContext) => {
  const ref = (value as { asset?: { _ref?: string } } | undefined)?.asset?._ref
  if (!ref) return true
  const [, width, ext] = /-(\d+)x\d+-(\w+)$/.exec(ref) ?? []
  if (ext === 'gif') return 'GIFs are very heavy. Use a photo, or embed a video from YouTube.'
  if (Number(width) < 1200) return `Only ${width} pixels wide, so it may look soft. Aim for 1600 or more.`
  const size = await ctx.getClient({ apiVersion: '2025-02-19' }).fetch<number | null>('*[_id == $ref][0].size', { ref })
  return size && size > MAX_MB * 1e6 ? `This file is ${(size / 1e6).toFixed(1)} MB. Save it as a JPEG about 2400 pixels wide, under ${MAX_MB} MB.` : true
}

const picture = (name: string, title: string, description: string) =>
  defineField({
    name, title, description, type: 'image', group: 'images', options: { hotspot: true }, validation: (r) => r.custom(checkPicture).warning(),
    fields: [defineField({ name: 'alt', title: 'Alt text', type: 'string', description: 'What the picture shows, in the story’s language.' })],
  })

const text = defineArrayMember({
  type: 'block',
  styles: [{ title: 'Normal', value: 'normal' }],
  lists: [{ title: 'Bullets', value: 'bullet' }, { title: 'Numbers', value: 'number' }],
  marks: {
    decorators: [{ title: 'Bold', value: 'strong' }, { title: 'Italic', value: 'em' }],
    annotations: [{
      name: 'link', type: 'object', title: 'Link',
      fields: [{
        name: 'href', type: 'string', title: 'Address',
        description: 'For our own pages use the path only, such as /food/maharashtrian. Hindi pages add /hi themselves.',
        validation: (r) => r.required().regex(/^(\/(?!\/)|https?:|mailto:|tel:|#)/, { name: 'path or web address' }),
      }],
    }],
  },
})

export const story = defineType({
  name: 'story', title: 'Story', type: 'document',
  groups: [
    { name: 'main', title: 'Story', default: true }, { name: 'images', title: 'Pictures' },
    { name: 'details', title: 'Details' }, { name: 'search', title: 'Search' },
  ],
  fields: [
    defineField({
      name: 'kind', type: 'string', group: 'main', initialValue: 'article', validation: (r) => r.required(),
      options: { layout: 'radio', list: ['destination', 'article', 'recipe', 'itinerary', 'package', 'hub', 'page'] },
    }),
    defineField({
      name: 'language', type: 'string', group: 'main', initialValue: 'en', validation: (r) => r.required(),
      options: { layout: 'radio', direction: 'horizontal', list: [{ title: 'English', value: 'en' }, { title: 'हिंदी', value: 'hi' }] },
    }),
    defineField({
      name: 'path', type: 'string', group: 'main',
      description: 'Such as /food/maharashtrian/misal-pav. Use the same path for both languages: that is what links the translations.',
      validation: (r) => r.required().regex(PATH, { name: 'path' }).custom(async (path, ctx) => {
        if (!path) return true
        if (/\/page\/\d+$/.test(path) || /^\/(hi|api|sitemaps)(\/|$)/.test(path)) return 'This path is reserved.'
        const id = String(ctx.document?._id ?? '').replace(/^drafts\./, '')
        const taken = await ctx.getClient({ apiVersion: '2025-02-19' }).fetch<number>(
          'count(*[_type == "story" && language == $l && path == $path && !(_id in [$id, "drafts." + $id])])',
          { l: ctx.document?.language ?? 'en', path, id },
        )
        return taken ? 'Another story in this language already uses this path.' : true
      }),
    }),
    defineField({ name: 'title', type: 'string', group: 'main', description: 'First line of the headline (white).', validation: (r) => r.required().max(60) }),
    defineField({ name: 'label', title: 'Breadcrumb name', type: 'string', group: 'details', description: 'Short name such as Konkan. If empty, the search title up to its first colon is used.', validation: (r) => r.max(40) }),
    defineField({ name: 'accent', title: 'Headline, second line', type: 'string', group: 'main', description: 'Shown in yellow italics. Optional.' }),
    defineField({ name: 'dek', title: 'Standfirst', type: 'string', group: 'main', description: 'One line under the headline, also used on cards.', validation: (r) => r.required().max(140) }),
    defineField({ name: 'tag', title: 'Label', type: 'string', group: 'main', description: 'Such as Travel, Recipe, Arts & traditions.' }),
    defineField({
      name: 'answer', title: 'Direct answer', type: 'text', rows: 4, group: 'main',
      description: 'Answer the reader’s question in 40 to 80 words that make sense on their own. Search and AI engines quote this.',
      validation: (r) => [
        r.required(),
        r.custom((v?: string) => {
          const n = v?.trim().split(/\s+/).length ?? 0
          return n >= 35 && n <= 90 ? true : `Aim for 40 to 80 words (now ${n}).`
        }).warning(),
      ],
    }),
    defineField({
      name: 'sections', type: 'array', group: 'main',
      of: [defineArrayMember({
        name: 'section', type: 'object',
        fields: [
          defineField({ name: 'heading', type: 'string', description: 'Best written as the question a reader would ask.', validation: (r) => r.required() }),
          defineField({ name: 'body', type: 'array', of: [text] }),
          defineField({ name: 'image', type: 'image', options: { hotspot: true }, validation: (r) => r.custom(checkPicture).warning(), fields: [defineField({ name: 'alt', title: 'Alt text', type: 'string' })] }),
          defineField({ name: 'artwork', title: 'Or built-in artwork', type: 'string', options: { list: ARTWORK } }),
          defineField({ name: 'imageAlt', title: 'Alt text for built-in artwork', type: 'string' }),
        ],
        preview: { select: { title: 'heading' } },
      })],
    }),
    defineField({
      name: 'recipe', type: 'object', group: 'main', hidden: only('recipe'),
      validation: (r) => r.custom((v, ctx) => ((ctx.document as Parent)?.kind === 'recipe' && !v ? 'A recipe needs these details.' : true)),
      fields: [
        defineField({ name: 'yield', title: 'Serves', type: 'string', validation: (r) => r.required() }),
        defineField({ name: 'prep', title: 'Preparation (minutes)', type: 'number', validation: (r) => r.required().integer().min(0) }),
        defineField({ name: 'cook', title: 'Cooking (minutes)', type: 'number', validation: (r) => r.required().integer().min(0) }),
        defineField({ name: 'cuisine', type: 'string', validation: (r) => r.required() }),
        defineField({ name: 'category', title: 'Course', type: 'string', validation: (r) => r.required() }),
        defineField({ name: 'ingredients', type: 'array', of: [{ type: 'string' }], validation: (r) => r.required().min(1) }),
        defineField({ name: 'steps', title: 'Method', type: 'array', of: [{ type: 'text', rows: 2 }], validation: (r) => r.required().min(1) }),
      ],
    }),
    defineField({
      name: 'days', title: 'Day by day', type: 'array', group: 'main', hidden: only('itinerary', 'package'),
      of: [defineArrayMember({
        name: 'day', type: 'object',
        fields: [defineField({ name: 'title', type: 'string', validation: (r) => r.required() }), defineField({ name: 'text', type: 'text', rows: 3, validation: (r) => r.required() })],
      })],
    }),
    defineField({
      name: 'faqs', title: 'Quick answers', type: 'array', group: 'main',
      of: [defineArrayMember({
        name: 'faq', type: 'object',
        fields: [defineField({ name: 'q', title: 'Question', type: 'string', validation: (r) => r.required() }), defineField({ name: 'a', title: 'Answer', type: 'text', rows: 3, validation: (r) => r.required() })],
      })],
    }),

    picture('image', 'Main picture', 'Used on cards, and on the page header unless a header picture is set.'),
    defineField({
      name: 'artwork', title: 'Or built-in artwork', type: 'string', group: 'images', options: { list: ARTWORK },
      validation: (r) => r.custom((v, ctx) => (v || (ctx.document?.image as { asset?: unknown } | undefined)?.asset ? true : 'Add a main picture or choose built-in artwork.')),
    }),
    defineField({ name: 'alt', title: 'Alt text for built-in artwork', type: 'string', group: 'images' }),
    picture('hero', 'Header picture', 'Optional wide picture, at least 1600 pixels across.'),
    defineField({ name: 'heroArtwork', title: 'Or built-in header artwork', type: 'string', group: 'images', options: { list: ARTWORK } }),

    defineField({ name: 'author', type: 'reference', to: [{ type: 'author' }], group: 'details' }),
    defineField({ name: 'published', type: 'date', group: 'details', initialValue: () => new Date().toISOString().slice(0, 10), validation: (r) => r.required() }),
    defineField({ name: 'updated', type: 'date', group: 'details', description: 'Change this when the facts change, not for typos.', initialValue: () => new Date().toISOString().slice(0, 10), validation: (r) => r.required() }),
    defineField({ name: 'place', type: 'string', group: 'details', description: 'Such as Malvan, Maharashtra' }),
    defineField({
      name: 'geo', title: 'Map position', type: 'object', group: 'details', hidden: only('destination'), options: { columns: 2 },
      fields: [
        defineField({ name: 'lat', title: 'Latitude', type: 'number', validation: (r) => r.min(-90).max(90) }),
        defineField({ name: 'lng', title: 'Longitude', type: 'number', validation: (r) => r.min(-180).max(180) }),
      ],
    }),
    defineField({
      name: 'sources', type: 'array', group: 'details',
      of: [defineArrayMember({
        name: 'source', type: 'object',
        fields: [defineField({ name: 'title', type: 'string', validation: (r) => r.required() }), defineField({ name: 'url', type: 'url', validation: (r) => r.required() })],
      })],
    }),
    defineField({
      name: 'related', title: 'Related stories', type: 'array', group: 'details', description: 'Paths of up to four stories. Empty places fill up from the same topic.',
      of: [{ type: 'string', validation: (r) => r.regex(PATH, { name: 'path' }) }], validation: (r) => r.unique().max(4),
    }),
    defineField({ name: 'posterWord', title: 'Word on the poster', type: 'string', group: 'details', description: '“Explore ___ with us”', validation: (r) => r.max(12) }),

    defineField({ name: 'metaTitle', title: 'Search title', type: 'string', group: 'search', validation: (r) => r.max(60).warning('Google may cut titles longer than this.') }),
    defineField({ name: 'description', title: 'Search description', type: 'text', rows: 3, group: 'search', validation: (r) => r.max(160).warning('Google may cut descriptions longer than this.') }),
  ],
  orderings: [{ name: 'updated', title: 'Recently updated', by: [{ field: 'updated', direction: 'desc' }] }],
  preview: {
    select: { title: 'title', accent: 'accent', path: 'path', language: 'language', media: 'image' },
    prepare: ({ title, accent, path, language, media }) => ({ title: [title, accent].filter(Boolean).join(' '), subtitle: `${language === 'hi' ? 'हिंदी' : 'EN'} · ${path ?? ''}`, media }),
  },
})
