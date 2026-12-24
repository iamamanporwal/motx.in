import type { GetServerSideProps } from 'next'
import { getIndex } from '../lib/content.ts'
import { site } from '../lib/site.ts'
import { send } from '../lib/xml.ts'
import { CHUNK, sectionOf } from './sitemaps/[file]'

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const groups = new Map<string, string[]>([['pages', []]])
  for (const e of await getIndex()) {
    const s = sectionOf(e.path)
    groups.set(s, [...(groups.get(s) ?? []), e.updated])
  }
  const files = [...groups].flatMap(([name, dates]) =>
    Array.from({ length: Math.max(1, Math.ceil(dates.length / CHUNK)) }, (_, i) => ({ loc: `${site.url}/sitemaps/${name}-${i + 1}.xml`, mod: [...dates].sort().at(-1) })))
  return send(res, 'application/xml', `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${files.map((f) => `<sitemap><loc>${f.loc}</loc>${f.mod ? `<lastmod>${f.mod}</lastmod>` : ''}</sitemap>`).join('\n')}\n</sitemapindex>\n`)
}
export default function Sitemap() { return null }
