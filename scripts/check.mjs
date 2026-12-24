// Crawls every sitemap URL on a running site and checks the SEO contract.
// Usage: npm run build && npm start, then: npm run check [-- http://localhost:3000]
const base = (process.argv[2] ?? 'http://localhost:3000').replace(/\/$/, '')
const get = async (p) => { const r = await fetch(base + p, { redirect: 'manual' }); return { status: r.status, body: await r.text() } }
const locs = (x) => [...x.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
const bad = []
const fail = (p, m) => bad.push(`${p}: ${m}`)

const index = locs((await get('/sitemap.xml')).body)
const origin = new URL(index[0]).origin
const urls = (await Promise.all(index.map(async (u) => locs((await get(new URL(u).pathname)).body)))).flat().map((u) => new URL(u).pathname)
const pages = new Map()
const queue = [...urls]
await Promise.all(Array.from({ length: 8 }, async () => { while (queue.length) { const p = queue.pop(); pages.set(p, await get(p)) } }))

const alts = new Map(), titles = new Map(), links = new Set(), inbound = new Map(), types = {}
for (const [p, { status, body }] of pages) {
  if (status !== 200) { fail(p, `status ${status}`); continue }
  const one = (re) => body.match(re)?.[1]
  const un = (s = '') => s.replace(/&#x27;/g, "'").replace(/&amp;/g, '&')
  const title = un(one(/<title[^>]*>([^<]*)/)), desc = un(one(/name="description" content="([^"]*)/))
  if (!title || title.length > 70) fail(p, `title length ${title?.length}`)
  if (titles.has(title)) fail(p, `same title as ${titles.get(title)}`)
  titles.set(title, p)
  if (!desc || desc.length < 70 || desc.length > 170) fail(p, `description length ${desc?.length}`)
  if (one(/rel="canonical" href="([^"]*)/) !== origin + p) fail(p, 'canonical mismatch')
  if (!body.includes(`<html lang="${p === '/hi' || p.startsWith('/hi/') ? 'hi' : 'en'}"`)) fail(p, 'html lang')
  if ((body.match(/<h1/g) ?? []).length !== 1) fail(p, 'needs exactly one h1')
  if (/<script[^>]+src=/.test(body)) fail(p, 'ships external JavaScript')
  if (/<img(?![^>]*\balt=)/.test(body)) fail(p, 'image without alt')
  if (/<img(?![^>]*\bwidth=)/.test(body)) fail(p, 'image without dimensions')
  alts.set(p, Object.fromEntries([...body.matchAll(/hrefLang="([^"]+)" href="([^"]+)"/gi)].filter((m) => m[2].startsWith(origin)).map((m) => [m[1], new URL(m[2]).pathname])))
  try {
    const graph = JSON.parse(one(/application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/))['@graph']
    for (const g of graph) types[g['@type']] = (types[g['@type']] ?? 0) + 1
    for (const g of graph) for (const k of { Recipe: ['name', 'image', 'recipeIngredient', 'recipeInstructions'], Article: ['headline', 'image', 'author', 'datePublished'], BreadcrumbList: ['itemListElement'], FAQPage: ['mainEntity'] }[g['@type']] ?? []) if (!g[k]) fail(p, `${g['@type']} missing ${k}`)
  } catch { fail(p, 'JSON-LD does not parse') }
  const ids = new Set([...body.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]))
  for (const [, h] of body.matchAll(/<a[^>]+href="([^"]+)"/g)) {
    if (h.startsWith('#') && !ids.has(h.slice(1))) fail(p, `broken anchor ${h}`)
    if (h.startsWith('/')) { const t = h.split('#')[0]; links.add(t); if (t !== p) inbound.set(t, (inbound.get(t) ?? 0) + 1) }
  }
}
for (const [p, a] of alts) for (const l of ['en', 'hi']) {
  if (!a[l]) fail(p, `no hreflang ${l}`)
  else if (alts.get(a[l])?.[p.startsWith('/hi') ? 'hi' : 'en'] !== p) fail(p, `hreflang ${l} is not returned`)
}
for (const l of links) if (!pages.has(l) && (await get(l)).status !== 200) fail(l, 'broken internal link')
for (const p of pages.keys()) if (!inbound.get(p)) fail(p, 'orphan page')
for (const p of ['/robots.txt', '/llms.txt']) if ((await get(p)).status !== 200) fail(p, 'missing')
if ((await get('/no-such-page')).status !== 404) fail('/no-such-page', 'should be 404')

console.log(`${pages.size} pages, ${links.size} internal link targets`, types)
console.log(bad.length ? `${bad.length} problems\n${bad.join('\n')}` : 'All checks passed')
process.exit(bad.length ? 1 : 0)
