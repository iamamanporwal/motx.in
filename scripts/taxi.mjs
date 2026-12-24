// Turns content/taxi/*.txt into Sanity drafts (content-taxi.ndjson) and checks them.
// Usage: node --experimental-strip-types scripts/taxi.mjs [--docs file.json]
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { toBlocks } from '../lib/blocks.ts'

const DIR = 'content/taxi', today = new Date().toISOString().slice(0, 10)
const routes = JSON.parse(readFileSync(`${DIR}/routes.json`, 'utf8'))
const ALT = {
  escapes: 'Painting of a road trip through green Maharashtra hills', team: 'Painting of a group of travellers on a trip together', beach: 'Painting of a palm-lined Konkan beach',
  village: 'Painting of a red-roofed village house with flowers', fort: 'Painting of a hill fort with a saffron flag', fort2: 'Painting of a stone sea fort on the Maharashtra coast',
  'b-hero': 'Painting of a boat on the coast at sunset', ganesh: 'Painting of a Ganesh idol in a festival procession',
}
const round = (km) => (km > 60 ? Math.round(km / 5) * 5 : km)
/** The header holds about three lines: one clean clause, 90 characters at most. */
const short = (s) => { if (s.length <= 90) return s; const cut = fit(s, 89, /, /.test(s.slice(30, 89)) ? ', ' : ' ').replace(/ (for|and|to|by|in|or|with|on|from|the|a|of|when|what|how)$/, '').replace(/[.,:]$/, ''); return `${cut}.` }
/** Pages whose longer headline leaves room for only a short intro. */
const INTRO = {
  '/taxi/guides/interstate-taxi-permit': 'Permits and border rules, before you book.',
  '/taxi/dahanu/dahanu-to-nashik': 'The Jawhar hill road, with a temple stop.',
  '/taxi/dahanu/bordi-beach-taxi': 'A quiet beach, fruit farms and sunset.',
}
const hm = (m) => { const r = Math.round(m / 5) * 5, h = Math.floor(r / 60); return [h && `${h} hour${h > 1 ? 's' : ''}`, r % 60 && `${r % 60} minutes`].filter(Boolean).join(' ') }
const docs = [], bad = []
/** Cut at a natural break so it fits the editor's limits. */
const fit = (s, max, at) => { while (s.length > max && s.includes(at)) s = s.slice(0, s.lastIndexOf(at)); return s }

function facts(key) {
  const r = routes[key]
  if (!r) { bad.push(`no route ${key}`); return null }
  const [km, min] = r, k = round(km)
  let text = `- **Road distance:** about ${k} km\n- **Clear-road driving time:** about ${hm(min)}\n`
  if (min <= 240) text += `- **Plan for:** up to ${hm(min * 1.7)} when city or weekend traffic is heavy`
  else if (min <= 420) text += `- **Plan for:** about ${Math.round(min * 1.25 / 60)}–${Math.round(min * 1.5 / 60)} hours with traffic, food and rest\n- **Night halt:** optional on a morning start; sensible after a long flight`
  else { const d = Math.max(2, Math.ceil(min * 1.2 / 60 / 9)); text += `- **Plan for:** ${d} driving days, with proper rest\n- **Night halts:** ${d - 1}${d > 2 ? '\n- **Worth comparing:** a flight plus a local cab at the other end' : ''}` }
  return ['Distance and driving time', `${text}\n\nDistance and clear-road time come from OpenStreetMap routing between the main stations or airports. Your address, roadworks and weather will change both.`]
}
const heads = { hub: 'hub' }
for (const f of readdirSync(DIR).filter((x) => x.endsWith('.txt')).sort()) {
  for (const raw of readFileSync(`${DIR}/${f}`, 'utf8').split(/\n(?=[@~] )/)) {
    const lines = raw.trim().split('\n'), first = lines.shift(), head = first.slice(2).split(' | ').map((s) => s.trim())
    const d = { sections: [], faqs: [] }
    if (first[0] === '~') {
      const [slug, city, state, image] = head
      const km = routes[`bom>${slug}`]?.[0]
      const known = city.replace(/ \(.*/, '')
      Object.assign(d, { path: `/taxi/mumbai-airport/${slug === 'kevadia' ? 'statue-of-unity' : slug}`, route: `bom>${slug}`, image, posterWord: known.length <= 12 ? known : 'India', kind: 'article', place: state,
        metaTitle: [`Mumbai Airport to ${known} Taxi: Distance, Time, Route`, `Mumbai Airport to ${known} Taxi Guide`, `Mumbai Airport to ${known} Taxi`].find((t) => t.length <= 60) ?? `Mumbai Airport to ${known}`, title: 'Mumbai Airport to', accent: `${known} by taxi`,
        dek: `Mumbai Airport to ${known} taxi: about ${round(km)} km by road. See driving time, route advice, night halts and what to confirm before booking.` })
    } else {
      const [path, route, image, posterWord] = head
      Object.assign(d, { path, route: route.includes('>') ? route : null, image, posterWord: posterWord.length <= 12 ? posterWord : 'Maharashtra'.slice(0, 12), kind: route === 'hub' ? heads.hub : 'article', place: 'Maharashtra' })
    }
    let cur = null
    for (const l of lines) {
      if (/^T /.test(l) && !cur) d.metaTitle = l.slice(2)
      else if (/^H /.test(l) && !cur) [d.title, d.accent] = l.slice(2).split(' | ')
      else if (/^D /.test(l) && !cur) d.dek = l.slice(2)
      else if (/^A /.test(l) && !cur) d.answer = l.slice(2)
      else if (l.startsWith('# ')) d.sections.push(cur = [l.slice(2), ''])
      else if (l.startsWith('? ')) d.faqs.push(cur = { q: l.slice(2), a: '' })
      else if (l.startsWith('= ')) cur.a = l.slice(2)
      else if (Array.isArray(cur)) cur[1] += `${l}\n`
      else if (l.trim()) bad.push(`${d.path}: stray line "${l.slice(0, 50)}"`)
    }
    if (d.route) { const x = facts(d.route); if (x) d.sections.unshift(x) }
    docs.push(d)
  }
}
// Checks
const seen = { path: new Map(), metaTitle: new Map() }
const paths = new Set(docs.map((d) => d.path))
for (const d of docs) {
  for (const k of ['path', 'metaTitle']) { if (seen[k].has(d[k])) bad.push(`${d.path}: same ${k} as ${seen[k].get(d[k])}`); seen[k].set(d[k], d.path) }
  if (!d.answer || !d.title || !d.dek) bad.push(`${d.path}: missing answer, title or dek`)
  if (d.metaTitle.length > 60) bad.push(`${d.path}: title ${d.metaTitle.length}`)
  if (d.dek.length < 70 || d.dek.length > 160) bad.push(`${d.path}: description ${d.dek.length}`)
  if (!paths.has(d.path.split('/').slice(0, -1).join('/')) && d.path !== '/taxi') bad.push(`${d.path}: no hub`)
  if (d.kind !== 'hub' && !d.faqs.length) bad.push(`${d.path}: no question`)
  if (!ALT[d.image]) bad.push(`${d.path}: image ${d.image}`)
}
const out = docs.map((d) => {
  const sib = docs.filter((x) => x.kind !== 'hub' && x.path !== d.path && x.path.split('/')[2] === d.path.split('/')[2])
  const at = docs.filter((x) => x.kind !== 'hub' && x.path.split('/')[2] === d.path.split('/')[2]).indexOf(d)
  const related = d.kind === 'hub' ? [] : [0, 1, 2, 3].map((i) => sib[(at + i) % sib.length]?.path).filter((p, i, a) => p && a.indexOf(p) === i)
  return {
    path: d.path, kind: d.kind, title: d.title, accent: d.accent ?? null, dek: INTRO[d.path] ?? short(d.dek), image: d.image, alt: ALT[d.image], tag: 'Taxi', label: fit(d.metaTitle.split(':')[0], 40, ' ').replace(/ (for|and|to|by|in|or|with|on|from)$/, '').replace(/,$/, ''), place: d.place, posterWord: d.posterWord,
    metaTitle: d.metaTitle, description: d.dek, answer: d.answer, sections: d.sections.map(([heading, body]) => ({ heading, body: toBlocks(body), image: null, imageAlt: null })), faqs: d.faqs,
    related, sources: d.route ? [{ title: 'OpenStreetMap', url: 'https://www.openstreetmap.org/copyright' }] : [], published: today, updated: today, lang: 'en',
  }
})
const i = process.argv.indexOf('--docs')
if (i > 0) writeFileSync(process.argv[i + 1], JSON.stringify(out))
let n = 0
const keyed = (t, l) => l.map((x) => ({ _type: t, _key: `t${n++}`, ...x }))
writeFileSync('content-taxi.ndjson', out.map(({ lang, image, sections, faqs, sources, ...d }) => JSON.stringify({
  _id: `drafts.story-${lang}${d.path.replaceAll('/', '-')}`, _type: 'story', language: lang, artwork: image, ...d,
  sections: keyed('section', sections.map(({ heading, body }) => ({ heading, body }))), faqs: keyed('faq', faqs), sources: keyed('source', sources),
})).join('\n') + '\n')
const words = out.map((d) => [d.answer, ...d.sections.flatMap((s) => s.body.flatMap((b) => b.children.map((c) => c.text))), ...d.faqs.map((f) => f.q + ' ' + f.a)].join(' ').split(/\s+/).length).sort((a, b) => a - b)
console.log(`${out.length} pages: ${out.filter((d) => d.kind === 'hub').length} hubs, ${out.filter((d) => /^\/taxi\/mumbai-airport\//.test(d.path)).length} airport-to-city, ${out.filter((d) => d.kind !== 'hub' && !/^\/taxi\/mumbai-airport\//.test(d.path)).length} local. Words: min ${words[0]}, median ${words[words.length >> 1]}, max ${words.at(-1)}`)
console.log(bad.length ? `${bad.length} problems\n${bad.join('\n')}` : 'Content checks passed')
