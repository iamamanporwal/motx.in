import type { Lang } from './site.ts'

export type Kind = 'destination' | 'article' | 'recipe' | 'itinerary' | 'package' | 'hub' | 'page'

/** The subset of Portable Text the site renders. Identical in Sanity and in the starter content. */
export type Span = { _type: 'span'; _key?: string; text: string; marks?: string[] }
export type Block = {
  _type: 'block'; _key?: string; style?: string; listItem?: 'bullet' | 'number'; level?: number
  markDefs?: { _key: string; _type: 'link'; href: string }[]; children: Span[]
}

export type Section = { heading: string; body: Block[]; image?: string | null; imageAlt?: string | null }
export type Faq = { q: string; a: string }
export type Recipe = {
  yield: string; prep: number; cook: number; cuisine: string; category: string
  ingredients: string[]; steps: string[]
}
export type Author = { name: string; role?: string | null; bio?: string | null; url?: string | null; isPerson: boolean }

/** What a card or link needs. */
export type Card = {
  path: string; kind: Kind; title: string; accent?: string | null; dek: string
  image: string; alt: string; tag: string; updated: string
  /** Short name for breadcrumbs. */
  label?: string | null
}

export type Doc = Card & {
  lang: Lang
  place: string
  /** Wider artwork for the page header, when the card image is too small for it. */
  hero?: string | null
  metaTitle: string
  description: string
  /** Self-contained 40-80 word answer; opens the page and is what answer engines quote. */
  answer: string
  sections: Section[]
  faqs?: Faq[] | null
  recipe?: Recipe | null
  days?: { title: string; text: string }[] | null
  geo?: { lat: number; lng: number } | null
  sources?: { title: string; url: string }[] | null
  /** Word on the enquiry poster: "Explore ___ with us" */
  posterWord?: string | null
  related?: string[] | null
  author?: Author | null
  published: string
}

export type Topic = { path: string; title: string; items: { path: string; title: string }[] }

export type Page = {
  doc: Doc
  /** Breadcrumb name of this page. */
  label: string
  crumbs: { path: string; title: string }[]
  related: Card[]
  children: Card[]
  /** Every story beneath a big hub, grouped by topic. Empty when one page already shows them all. */
  topics: Topic[]
  pageNo: number
  pages: number
  /** Does the same path exist in the other language? Drives hreflang. */
  twin: boolean
}
