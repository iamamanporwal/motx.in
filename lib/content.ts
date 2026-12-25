import type { Card, Doc, Page, Topic } from './types.ts'
import { LANGS, type Lang } from './site.ts'
import { en } from './seed/en.ts'
import { hi } from './seed/hi.ts'

const PROJECT = process.env.SANITY_PROJECT_ID?.trim()
const DATASET = process.env.SANITY_DATASET?.trim() || 'production'
export const usingSanity = Boolean(PROJECT)
/** Stories on each numbered page of a topic listing. */
export const PER_PAGE = 12

/** With Sanity, edits arrive by webhook; this daily refresh is only the safety net. */
export const REVALIDATE: number | false = usingSanity ? 86400 : false

const seed: Record<Lang, Doc[]> = { en, hi }

const IMG = `coalesce(image.asset->url, artwork)`
const CARD = `path, kind, title, accent, dek, "image": ${IMG}, "alt": coalesce(image.alt, alt, title), "tag": coalesce(tag, ""), updated, "label": coalesce(label, metaTitle, title)`
const DOC = `${CARD}, "lang": language, place, "hero": coalesce(hero.asset->url, heroArtwork), "metaTitle": coalesce(metaTitle, title), "description": coalesce(description, dek), answer,
  "sections": coalesce(sections[]{heading, "body": coalesce(body, []), "image": coalesce(image.asset->url, artwork), "imageAlt": coalesce(image.alt, imageAlt)}, []),
  faqs[]{q, a}, recipe, days[]{title, text}, "geo": geo{lat, lng}, sources[]{title, url}, posterWord, related, published,
  "author": author->{name, role, bio, url, "isPerson": true}`
const LIVE = `_type == "story" && !(_id in path("drafts.**")) && language == $lang && defined(path)`

async function groq<T>(query: string, params: Record<string, unknown>): Promise<T> {
  const url = new URL(`https://${PROJECT}.api.sanity.io/v2025-02-19/data/query/${DATASET}`)
  url.searchParams.set('query', query)
  url.searchParams.set('perspective', 'published')
  for (const [k, v] of Object.entries(params)) url.searchParams.set(`$${k}`, JSON.stringify(v))
  // The uncached API host: this only runs when a page is (re)built, and a rebuild must not read a stale copy.
  let res = await fetch(url)
  // A full build asks for hundreds of pages at once and can hit Sanity's rate limit; wait and try again.
  for (let i = 0; res.status === 429 && i < 5; i++) {
    await new Promise((r) => setTimeout(r, 500 * 2 ** i + Math.random() * 500))
    res = await fetch(url)
  }
  if (!res.ok) throw new Error(`Sanity query failed: ${res.status} ${await res.text()}`)
  return ((await res.json()) as { result: T }).result
}

const card = (d: Doc): Card => ({
  path: d.path, kind: d.kind, title: d.title, accent: d.accent ?? null, dek: d.dek, image: d.image, alt: d.alt, tag: d.tag, updated: d.updated, label: d.label || d.metaTitle,
})
/** 'Sindhudurg Fort, Malvan: How to Visit' -> 'Sindhudurg Fort, Malvan' */
export const label = (c: Pick<Card, 'label' | 'title'>) => (c.label || c.title).split(/[:|]/)[0].trim()
const newest = (a: Card, b: Card) => b.updated.localeCompare(a.updated) || a.path.localeCompare(b.path)

async function getDoc(lang: Lang, path: string): Promise<Doc | null> {
  if (usingSanity) return groq<Doc | null>(`*[${LIVE} && path == $path][0]{${DOC}}`, { lang, path })
  const d = seed[lang].find((x) => x.path === path)
  return d ? { ...d, label: d.label || d.metaTitle } : null
}

export async function getCards(lang: Lang, paths: string[]): Promise<Card[]> {
  if (!paths.length) return []
  const found = usingSanity
    ? await groq<Card[]>(`*[${LIVE} && path in $paths]{${CARD}}`, { lang, paths })
    : seed[lang].filter((d) => paths.includes(d.path)).map(card)
  return paths.flatMap((p) => found.find((c) => c.path === p) ?? [])
}

/** Everything filed beneath a hub, at any depth. */
async function getChildren(lang: Lang, path: string, from: number, count: number): Promise<{ items: Card[]; total: number }> {
  if (usingSanity) {
    const f = `${LIVE} && string::startsWith(path, $prefix)`
    return groq(`{"items": *[${f}] | order(updated desc, path asc)[${from}...${from + count}]{${CARD}}, "total": count(*[${f}])}`, {
      lang, prefix: `${path}/`,
    })
  }
  const all = seed[lang].filter((d) => d.path.startsWith(`${path}/`)).map(card).sort(newest)
  return { items: all.slice(from, from + count), total: all.length }
}

/** Every story beneath a hub, grouped under its closest hub. The hub's own direct stories come first. */
async function getTopics(lang: Lang, hub: Pick<Card, 'path' | 'title' | 'label'>): Promise<Topic[]> {
  type Row = Pick<Card, 'path' | 'kind' | 'title' | 'accent' | 'label'>
  const rows = usingSanity
    ? await groq<Row[]>(`*[${LIVE} && string::startsWith(path, $prefix)] | order(path asc){path, kind, title, accent, "label": coalesce(label, metaTitle, title)}`, { lang, prefix: `${hub.path}/` })
    : seed[lang].filter((d) => d.path.startsWith(`${hub.path}/`)).map(card).sort((a, b) => a.path.localeCompare(b.path))
  const topics = new Map<string, Topic>([hub, ...rows.filter((r) => r.kind === 'hub')].map((h) => [h.path, { path: h.path, title: label(h), items: [] }]))
  for (const r of rows) {
    if (r.kind === 'hub') continue
    let up = r.path
    do up = up.slice(0, up.lastIndexOf('/')); while (!topics.has(up))
    topics.get(up)!.items.push({ path: r.path, title: [r.title, r.accent].filter(Boolean).join(' ') })
  }
  return [...topics.values()].filter((t) => t.items.length)
}

export type Entry = { path: string; updated: string; kind: string; langs: Lang[] }
export async function getIndex(): Promise<Entry[]> {
  const rows = (
    await Promise.all(
      LANGS.map(async (lang) => {
        const list = usingSanity
          ? await groq<{ path: string; updated: string; kind: string }[]>(`*[${LIVE}]{path, updated, kind}`, { lang })
          : seed[lang].map(({ path, updated, kind }) => ({ path, updated, kind }))
        return list.map((r) => ({ ...r, lang }))
      }),
    )
  ).flat()
  const map = new Map<string, Entry>()
  for (const r of rows) {
    const e = map.get(r.path)
    if (e) {
      e.langs.push(r.lang)
      if (r.updated > e.updated) e.updated = r.updated
    } else map.set(r.path, { path: r.path, updated: r.updated, kind: r.kind, langs: [r.lang] })
  }
  return [...map.values()].sort((a, b) => a.path.localeCompare(b.path))
}

/** How many numbered pages each hub has in one language. */
export function hubPages(index: Entry[], lang: Lang): Map<string, number> {
  const counts = new Map<string, number>()
  const mine = index.filter((e) => e.langs.includes(lang))
  for (const { path } of mine) {
    for (let i = path.lastIndexOf('/'); i > 0; i = path.lastIndexOf('/', i - 1)) {
      const parent = path.slice(0, i)
      counts.set(parent, (counts.get(parent) ?? 0) + 1)
    }
  }
  return new Map(mine.filter((e) => e.kind === 'hub').map((e) => [e.path, Math.max(1, Math.ceil((counts.get(e.path) ?? 0) / PER_PAGE))]))
}

export async function getPage(lang: Lang, segments: string[]): Promise<Page | null> {
  let parts = segments
  let pageNo = 1
  if (parts.at(-2) === 'page' && /^[1-9]\d*$/.test(parts.at(-1)!)) {
    pageNo = Number(parts.at(-1))
    parts = parts.slice(0, -2)
    if (pageNo === 1) return null
  }
  const path = `/${parts.join('/')}`
  const doc = await getDoc(lang, path)
  if (!doc || (pageNo > 1 && doc.kind !== 'hub')) return null

  const ancestors = parts.slice(0, -1).map((_, i) => `/${parts.slice(0, i + 1).join('/')}`)
  const other: Lang = lang === 'en' ? 'hi' : 'en'
  const [crumbs, picked, kids, siblings, twin] = await Promise.all([
    getCards(lang, ancestors),
    getCards(lang, doc.related ?? []),
    doc.kind === 'hub' ? getChildren(lang, path, (pageNo - 1) * PER_PAGE, PER_PAGE) : { items: [], total: 0 },
    // Same topic cluster fills any gaps the editor left in "related".
    doc.kind !== 'hub' && ancestors.length ? getChildren(lang, ancestors[0], 0, 8) : { items: [], total: 0 },
    getDoc(other, path),
  ])
  const pages = Math.max(1, Math.ceil(kids.total / PER_PAGE))
  if (pageNo > pages) return null
  const topics = pages > 1 && pageNo === 1 ? await getTopics(lang, doc) : []
  const seen = new Set([path, ...picked.map((c) => c.path)])
  const related = [...picked, ...siblings.items.filter((c) => c.kind !== 'hub' && !seen.has(c.path))].slice(0, 4)
  return { doc, label: label(doc), crumbs: crumbs.map((c) => ({ path: c.path, title: label(c) })), related, children: kids.items, topics, pageNo, pages, twin: Boolean(twin) }
}
