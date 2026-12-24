import type { Doc, Section } from '../types.ts'
import type { Lang } from '../site.ts'
import { toBlocks } from '../blocks.ts'

type Raw = Omit<Doc, 'lang' | 'sections' | 'published' | 'updated' | 'metaTitle' | 'place'> & {
  metaTitle?: string; place?: string
  sections: [heading: string, body: string, image?: string, imageAlt?: string][]
}

export const build = (lang: Lang, docs: Raw[]): Doc[] =>
  docs.map((d) => ({
    place: '',
    metaTitle: d.title,
    ...d,
    lang,
    published: '2026-12-24',
    updated: '2026-12-24',
    sections: d.sections.map(([heading, body, image, imageAlt]): Section => ({ heading, body: toBlocks(body), image: image ?? null, imageAlt: imageAlt ?? null })),
  }))

export const unesco = { title: 'UNESCO: Maratha Military Landscapes of India', url: 'https://whc.unesco.org/en/list/1739' }
export const konkanRail = { title: 'Konkan Railway', url: 'https://konkanrailway.com' }
export const mtdc = { title: 'Maharashtra Tourism', url: 'https://maharashtratourism.gov.in' }
export const ajanta = { title: 'UNESCO: Ajanta Caves', url: 'https://whc.unesco.org/en/list/242' }
export const ellora = { title: 'UNESCO: Ellora Caves', url: 'https://whc.unesco.org/en/list/243' }
