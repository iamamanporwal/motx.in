import type { GetServerSideProps } from 'next'
import { getIndex, type Entry } from '../../lib/content.ts'
import { abs } from '../../lib/site.ts'
import { esc, send } from '../../lib/xml.ts'

/** URLs per file: two languages per entry keeps this well under the 50,000 limit. */
export const CHUNK = 10000
const SECTIONS = ['explore', 'food', 'journeys', 'culture']
export const sectionOf = (path: string) => { const s = path.split('/')[1]; return SECTIONS.includes(s) ? s : 'pages' }

export const getServerSideProps: GetServerSideProps = async ({ res, params }) => {
  const m = /^([a-z]+)-([1-9]\d*)\.xml$/.exec(String(params?.file))
  if (!m || ![...SECTIONS, 'pages'].includes(m[1])) return { notFound: true }
  const n = Number(m[2])
  const all: Entry[] = (await getIndex()).filter((e) => sectionOf(e.path) === m[1])
  if (m[1] === 'pages') all.unshift({ path: '/', updated: '', kind: 'page', langs: ['en', 'hi'] })
  const rows = all.slice((n - 1) * CHUNK, n * CHUNK)
  if (!rows.length) return { notFound: true }
  const urls = rows.flatMap((e) => {
    const alt = [...e.langs.map((l) => [l, abs(l, e.path)]), ['x-default', abs(e.langs.includes('en') ? 'en' : e.langs[0], e.path)]]
      .map(([l, u]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${esc(u)}"/>`).join('')
    return e.langs.map((l) => `<url><loc>${esc(abs(l, e.path))}</loc>${e.updated ? `<lastmod>${e.updated}</lastmod>` : ''}${alt}</url>`)
  })
  return send(res, 'application/xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`)
}
export default function Sitemap() { return null }
