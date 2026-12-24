// Writes the built-in stories as a Sanity import file: npm run seed
import { writeFileSync } from 'node:fs'
import { en } from '../lib/seed/en.ts'
import { hi } from '../lib/seed/hi.ts'

let n = 0
/** Sanity needs a _key on every object in an array. */
const keyed = <T extends object>(type: string, list: T[] | null | undefined) => list?.map((x) => ({ _type: type, _key: `s${n++}`, ...x }))
const lines = [...en, ...hi].map((d) => {
  const { lang, image, hero, sections, faqs, days, sources, author, ...rest } = d
  return JSON.stringify({
    _id: `story-${lang}${d.path.replaceAll('/', '-')}`,
    _type: 'story',
    language: lang,
    artwork: image,
    heroArtwork: hero ?? undefined,
    ...rest,
    sections: keyed('section', sections.map(({ image: artwork, imageAlt, ...s }) => ({ ...s, artwork: artwork ?? undefined, imageAlt: imageAlt ?? undefined }))),
    faqs: keyed('faq', faqs),
    days: keyed('day', days),
    sources: keyed('source', sources),
  })
})
const file = process.argv[2] ?? 'content.ndjson'
writeFileSync(file, `${lines.join('\n')}\n`)
console.log(`${lines.length} stories written to ${file}`)
