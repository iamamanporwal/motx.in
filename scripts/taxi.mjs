// Turns content/taxi/*.txt (English) and content/taxi/hi/*.txt (Hindi) into Sanity drafts (content-taxi.ndjson) and checks them.
// Usage: node --experimental-strip-types scripts/taxi.mjs [--docs file.json]
// Hindi heads are "@ path | posterWord" and "~ slug | city | state"; route, picture and kind come from the English page.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { toBlocks } from '../lib/blocks.ts'

/** The section that holds the taxi pages. Files here say /taxi/...; the site serves /journeys/taxi/.... */
const SECTION = '/journeys'
const DIR = 'content/taxi', today = new Date().toISOString().slice(0, 10)
const routes = JSON.parse(readFileSync(`${DIR}/routes.json`, 'utf8'))
const ALT = {
  escapes: 'Painting of a road trip through green Maharashtra hills', team: 'Painting of a group of travellers on a trip together', beach: 'Painting of a palm-lined Konkan beach',
  village: 'Painting of a red-roofed village house with flowers', fort: 'Painting of a hill fort with a saffron flag', fort2: 'Painting of a stone sea fort on the Maharashtra coast',
  'b-hero': 'Painting of a boat on the coast at sunset', ganesh: 'Painting of a Ganesh idol in a festival procession',
}
const ALT_HI = {
  escapes: 'महाराष्ट्र के हरे पहाड़ों में सड़क यात्रा की पेंटिंग', team: 'साथ घूमने निकले यात्रियों के समूह की पेंटिंग', beach: 'ताड़ के पेड़ों वाले कोंकण के बीच की पेंटिंग',
  village: 'लाल छत और फूलों वाले गांव के घर की पेंटिंग', fort: 'भगवा झंडे वाले पहाड़ी किले की पेंटिंग', fort2: 'महाराष्ट्र तट पर पत्थर के समुद्री किले की पेंटिंग',
  'b-hero': 'सूर्यास्त के समय तट पर नाव की पेंटिंग', ganesh: 'त्योहार के जुलूस में गणेश मूर्ति की पेंटिंग',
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
// Hindi
const hmHi = (m) => { const r = Math.round(m / 5) * 5, h = Math.floor(r / 60); return [h && `${h} घंटे`, r % 60 && `${r % 60} मिनट`].filter(Boolean).join(' ').replace(/^1 घंटे/, '1 घंटा') }
function factsHi(key) {
  const [km, min] = routes[key], k = round(km)
  let text = `- **सड़क की दूरी:** करीब ${k} किमी\n- **खाली सड़क पर समय:** करीब ${hmHi(min)}\n`
  if (min <= 240) text += `- **इतना समय रखें:** शहर या वीकेंड के भारी ट्रैफिक में ${hmHi(min * 1.7)} तक`
  else if (min <= 420) text += `- **इतना समय रखें:** ट्रैफिक, खाने और आराम समेत करीब ${Math.round(min * 1.25 / 60)}–${Math.round(min * 1.5 / 60)} घंटे\n- **रात का पड़ाव:** सुबह निकलें तो ज़रूरी नहीं; लंबी फ्लाइट के बाद रुकना ठीक है`
  else { const d = Math.max(2, Math.ceil(min * 1.2 / 60 / 9)); text += `- **इतना समय रखें:** पूरे आराम के साथ ${d} दिन की ड्राइव\n- **रात के पड़ाव:** ${d - 1}${d > 2 ? '\n- **यह भी देखें:** फ्लाइट और वहां पहुंचकर लोकल कैब' : ''}` }
  return ['कितनी दूरी है और कितना समय लगता है?', `${text}\n\nदूरी और खाली सड़क का समय मुख्य स्टेशनों या एयरपोर्ट के बीच OpenStreetMap के रास्ते से लिया गया है। आपका पता, सड़क का काम और मौसम, दोनों को बदल सकते हैं।`]
}
const hi = new Map(), digits = (d, own) => [...new Set([d.answer, ...d.sections.slice(own).flat(), ...d.faqs.flatMap((f) => [f.q, f.a])].join(' ').match(/\d+(?:[.,:]\d+)*/g) ?? [])].sort().join(' ')
for (const f of readdirSync(`${DIR}/hi`).filter((x) => x.endsWith('.txt')).sort()) {
  for (const raw of readFileSync(`${DIR}/hi/${f}`, 'utf8').split(/\n(?=[@~] )/)) {
    const lines = raw.trim().split('\n'), first = lines.shift(), head = first.slice(2).split(' | ').map((s) => s.trim())
    const path = first[0] === '~' ? `/taxi/mumbai-airport/${head[0] === 'kevadia' ? 'statue-of-unity' : head[0]}` : head[0], e = docs.find((x) => x.path === path)
    if (!e || hi.has(path)) { bad.push(`hi ${path}: ${e ? 'twice' : 'no English page'}`); continue }
    const d = { path, route: e.route, image: e.image, kind: e.kind, sections: [], faqs: [], place: 'महाराष्ट्र', posterWord: head[1] }
    if (first[0] === '~') {
      const known = head[1].replace(/ \(.*/, ''), km = round(routes[e.route][0])
      Object.assign(d, { place: head[2], posterWord: known.length <= 12 ? known : 'भारत', title: 'मुंबई एयरपोर्ट से', accent: `${known} टैक्सी`, intro: `करीब ${km} किमी: रास्ता, समय और काम की सलाह।`,
        metaTitle: [`मुंबई एयरपोर्ट से ${known} टैक्सी: दूरी, समय और रास्ता`, `मुंबई एयरपोर्ट से ${known} टैक्सी: दूरी, समय`, `मुंबई एयरपोर्ट से ${known} टैक्सी`].find((t) => t.length <= 60),
        dek: `मुंबई एयरपोर्ट से ${known} टैक्सी: सड़क से करीब ${km} किमी। ड्राइविंग का समय, सही रास्ता, रात का पड़ाव और बुकिंग से पहले क्या पक्का करें।` })
    }
    let cur = null
    for (const l of lines) {
      if (/^[THDSAL] /.test(l) && !cur) {
        if (l[0] === 'H') [d.title, d.accent] = l.slice(2).split(' | ')
        else d[{ T: 'metaTitle', D: 'dek', S: 'intro', A: 'answer', L: 'label' }[l[0]]] = l.slice(2)
      } else if (l.startsWith('# ')) d.sections.push(cur = [l.slice(2), ''])
      else if (l.startsWith('? ')) d.faqs.push(cur = { q: l.slice(2), a: '' })
      else if (l.startsWith('= ')) cur.a = l.slice(2)
      else if (Array.isArray(cur)) cur[1] += `${l}\n`
      else if (l.trim()) bad.push(`hi ${path}: stray line "${l.slice(0, 50)}"`)
    }
    const own = e.route ? 1 : 0
    if (d.sections.length !== e.sections.length - own || d.faqs.length !== e.faqs.length) bad.push(`hi ${path}: sections or questions differ from English`)
    if (digits(d, 0) !== digits(e, own)) bad.push(`hi ${path}: numbers "${digits(d, 0)}" but English "${digits(e, own)}"`)
    if (e.route) d.sections.unshift(factsHi(e.route))
    // The first sentence, without the words before its colon, becomes the line under the headline.
    if (!d.intro) {
      const [first, ...more] = d.dek.split(/(?<=[।?])\s/), after = first.includes(': ') ? first.slice(first.indexOf(': ') + 2) : first
      d.intro = after.length <= 90 ? (after.length < 25 && more[0]?.length + after.length < 90 ? `${after} ${more[0]}` : after) : `${fit(after, 89, ', ').replace(/[।,]$/, '')}।`
      if (d.intro.length > 91) bad.push(`hi ${path}: line under the headline ${d.intro.length}`)
    }
    hi.set(path, d)
  }
}
for (const d of docs) if (!hi.has(d.path)) bad.push(`${d.path}: no Hindi page`)

// Checks
const paths = new Set(docs.map((d) => d.path))
for (const set of [docs, [...hi.values()]]) { const seen = { path: new Map(), metaTitle: new Map() }; for (const d of set) {
  for (const k of ['path', 'metaTitle']) { if (seen[k].has(d[k])) bad.push(`${d.path}: same ${k} as ${seen[k].get(d[k])}`); seen[k].set(d[k], d.path) }
  if (!d.answer || !d.title || !d.dek) bad.push(`${d.path}: missing answer, title or dek`)
  if (!d.metaTitle) { bad.push(`${d.path}: no search title`); continue }
  if (d.title.length > 60 || (d.intro ?? '').length > 140 || (set !== docs && d.posterWord.length > 12)) bad.push(`${d.path}: headline, intro or poster word too long`)
  if (d.metaTitle.length > 60) bad.push(`${d.path}: title ${d.metaTitle.length}`)
  if (d.dek.length < 70 || d.dek.length > 160) bad.push(`${d.path}: description ${d.dek.length}`)
  if (!paths.has(d.path.split('/').slice(0, -1).join('/')) && d.path !== '/taxi') bad.push(`${d.path}: no hub`)
  if (d.kind !== 'hub' && !d.faqs.length) bad.push(`${d.path}: no question`)
  if (!ALT[d.image]) bad.push(`${d.path}: image ${d.image}`)
} }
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
for (const e of out.slice()) {
  const d = hi.get(e.path)
  if (d) out.push({ ...e, title: d.title, accent: d.accent ?? null, dek: d.intro, alt: ALT_HI[d.image], tag: 'टैक्सी', place: d.place, posterWord: d.posterWord, metaTitle: d.metaTitle, description: d.dek, answer: d.answer, faqs: d.faqs, lang: 'hi',
    label: d.label ?? fit(d.metaTitle.split(/[:?]/)[0], 40, ' ').replace(/ (के|की|का|से|में|और|या|पर|को|लिए|साथ)$/, '').replace(/,$/, ''),
    sections: d.sections.map(([heading, body]) => ({ heading, body: toBlocks(body), image: null, imageAlt: null })) })
}
const i = process.argv.indexOf('--docs')
if (i > 0) writeFileSync(process.argv[i + 1], JSON.stringify(out))
let n = 0
const keyed = (t, l) => l.map((x) => ({ _type: t, _key: `t${n++}`, ...x }))
writeFileSync('content-taxi.ndjson', out.map(({ lang, image, sections, faqs, sources, path, related, ...d }) => JSON.stringify({
  _id: `drafts.story-${lang}${path.replaceAll('/', '-')}`, _type: 'story', language: lang, artwork: image, ...d,
  path: SECTION + path, related: related.map((p) => SECTION + p),
  sections: keyed('section', sections.map(({ heading, body }) => ({ heading, body }))), faqs: keyed('faq', faqs), sources: keyed('source', sources),
})).join('\n') + '\n')
const words = out.map((d) => [d.answer, ...d.sections.flatMap((s) => s.body.flatMap((b) => b.children.map((c) => c.text))), ...d.faqs.map((f) => f.q + ' ' + f.a)].join(' ').split(/\s+/).length).sort((a, b) => a - b)
console.log(`${out.length} pages: ${out.filter((d) => d.kind === 'hub').length} hubs, ${out.filter((d) => /^\/taxi\/mumbai-airport\//.test(d.path)).length} airport-to-city, ${out.filter((d) => d.kind !== 'hub' && !/^\/taxi\/mumbai-airport\//.test(d.path)).length} local. Words: min ${words[0]}, median ${words[words.length >> 1]}, max ${words.at(-1)}`)
console.log(bad.length ? `${bad.length} problems\n${bad.join('\n')}` : 'Content checks passed')
