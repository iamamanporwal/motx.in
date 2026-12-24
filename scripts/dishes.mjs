// Turns content/dishes/{en,hi}/*.txt into Sanity drafts (content-dishes.ndjson) and checks them.
// Usage: node --experimental-strip-types scripts/dishes.mjs [--docs file.json]
// Format: "@ path | kind | image | posterWord" (Hindi: "@ path | posterWord"), then T search title, H headline | accent,
// D description, S standfirst, L breadcrumb name (optional), A answer, R yield | prep | cook | cuisine | course, "+ ingredient", "1. step",
// "# heading" with body, "> source | url", "? question", "= answer".
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { toBlocks } from '../lib/blocks.ts'
import { en as liveEn } from '../lib/seed/en.ts'

const DIR = 'content/dishes', today = new Date().toISOString().slice(0, 10), bad = []
const images = JSON.parse(readFileSync(`${DIR}/images.json`, 'utf8'))
const TAG = { en: { recipe: 'Recipe', article: 'Food guide', hub: 'Food' }, hi: { recipe: 'रेसिपी', article: 'खाने की गाइड', hub: 'खाना' } }

function parse(lang) {
  const docs = []
  for (const f of readdirSync(`${DIR}/${lang}`).filter((x) => x.endsWith('.txt')).sort()) {
    for (const raw of readFileSync(`${DIR}/${lang}/${f}`, 'utf8').split(/\n(?=@ )/)) {
      const [first, ...lines] = raw.trim().split('\n'), h = first.slice(2).split(' | ').map((s) => s.trim())
      const d = { lang, path: h[0], posterWord: h.at(-1), sections: [], faqs: [], sources: [] }
      if (lang === 'en') Object.assign(d, { kind: h[1], image: h[2] })
      let cur = null
      for (const l of lines) {
        if (!cur && /^[THDSARL] /.test(l)) {
          const v = l.slice(2).trim()
          if (l[0] === 'T') d.metaTitle = v
          else if (l[0] === 'H') [d.title, d.accent] = v.split(' | ')
          else if (l[0] === 'D') d.description = v
          else if (l[0] === 'S') d.dek = v
          else if (l[0] === 'L') d.label = v
          else if (l[0] === 'A') d.answer = v
          else { const [y, prep, cook, cuisine, category] = v.split(' | '); d.recipe = { yield: y, prep: Number(prep), cook: Number(cook), cuisine, category, ingredients: [], steps: [] } }
        } else if (l.startsWith('# ')) d.sections.push(cur = [l.slice(2), ''])
        else if (l.startsWith('> ')) { const [title, url] = l.slice(2).split(' | '); d.sources.push({ title, url }) }
        else if (l.startsWith('? ')) d.faqs.push(cur = { q: l.slice(2), a: '' })
        else if (l.startsWith('= ')) cur.a = l.slice(2)
        else if (Array.isArray(cur)) cur[1] += `${l}\n`
        else if (d.recipe && l.startsWith('+ ')) d.recipe.ingredients.push(l.slice(2))
        else if (d.recipe && /^\d+\. /.test(l)) d.recipe.steps.push(l.replace(/^\d+\. /, ''))
        else if (l.trim()) bad.push(`${lang} ${d.path}: stray line "${l.slice(0, 50)}"`)
      }
      docs.push(d)
    }
  }
  return docs
}
const sets = { en: parse('en'), hi: parse('hi') }
const paths = new Set(sets.en.map((d) => d.path)), known = new Set([...paths, ...liveEn.map((d) => d.path)])
const plain = (s) => s.split(/\s+/).filter(Boolean).length
const label = (d) => (d.kind === 'hub' ? d.metaTitle.split(':')[0] : d.metaTitle.split(/[:?]/)[0]).replace(/ (Recipe|रेसिपी)$/, '').trim()
const words = { en: [], hi: [] }, seen = new Map(), used = new Map(), numbers = (s) => (s.match(/\d+(?:[./]\d+)?/g) ?? []).sort().join(' ')
for (const lang of ['en', 'hi']) for (const d of sets[lang]) {
  const at = `${lang} ${d.path}`, e = sets.en.find((x) => x.path === d.path)
  if (!e) { bad.push(`${at}: no English page`); continue }
  if (lang === 'hi') { d.kind = e.kind; d.image = e.image; d.sources = e.sources }
  if (!d.metaTitle || !d.title || !d.dek || !d.answer || !d.description) { bad.push(`${at}: missing field`); continue }
  if (d.metaTitle.length > 60) bad.push(`${at}: search title ${d.metaTitle.length}`)
  if (seen.has(d.metaTitle)) bad.push(`${at}: same title as ${seen.get(d.metaTitle)}`); seen.set(d.metaTitle, at)
  if (d.title.length > 60) bad.push(`${at}: headline ${d.title.length}`)
  if (d.description.length < 70 || d.description.length > 160) bad.push(`${at}: description ${d.description.length}`)
  if (d.dek.length > 140) bad.push(`${at}: standfirst ${d.dek.length}`)
  if (d.posterWord.length > 12) bad.push(`${at}: poster word ${d.posterWord.length}`)
  const a = plain(d.answer); if (a < 40 || a > 80) bad.push(`${at}: answer ${a} words`)
  const hub = sets[lang].find((x) => x.kind === 'hub' && d.path.startsWith(`${x.path}/`))
  if (d.label) { if (d.label.length > 40) bad.push(`${at}: label ${d.label.length}`) }
  else if (hub && label(d) === label(hub)) d.label = `${label(d)} ${lang === 'hi' ? 'रेसिपी' : 'recipe'}`
  else if (label(d).length > 40) d.label = label(d).slice(0, 41).replace(/\s+\S*$/, '').replace(/ (for|and|to|by|in|or|with|on|from|the|a|के|की|का|में|और|से|पर|को)$/, '')
  else d.label = label(d)
  if (!images[d.image]) bad.push(`${at}: no image ${d.image}`)
  else if (!existsSync(`${DIR}/img/${d.image}.jpg`)) bad.push(`${at}: image file missing ${d.image}`)
  if (lang === 'en') { if (used.has(d.image)) bad.push(`${at}: image also on ${used.get(d.image)}`); used.set(d.image, d.path) }
  if ((d.kind === 'recipe') !== Boolean(d.recipe)) bad.push(`${at}: recipe details`)
  if (d.kind !== 'hub' && (d.faqs.length < 2 || d.sections.length < (d.recipe ? 2 : 3))) bad.push(`${at}: thin`)
  if (d.faqs.some((f) => !f.a)) bad.push(`${at}: question without answer`)
  for (const [, l] of d.sections.map((s) => s[1]).join('\n').matchAll(/\]\((\/[^)]+)\)/g)) { if (!known.has(l)) bad.push(`${at}: broken link ${l}`); if (l === d.path) bad.push(`${at}: links to itself`) }
  if (lang === 'hi') {
    if (d.faqs.length !== e.faqs.length || d.sections.length !== e.sections.length) bad.push(`${at}: ${d.sections.length}/${d.faqs.length} sections/questions, English ${e.sections.length}/${e.faqs.length}`)
    if (d.recipe && e.recipe) {
      for (const k of ['prep', 'cook']) if (d.recipe[k] !== e.recipe[k]) bad.push(`${at}: ${k} differs`)
      if (d.recipe.ingredients.length !== e.recipe.ingredients.length || d.recipe.steps.length !== e.recipe.steps.length) bad.push(`${at}: ingredients or steps differ in number`)
      else for (const k of ['ingredients', 'steps']) d.recipe[k].forEach((x, i) => { if (numbers(x) !== numbers(e.recipe[k][i])) bad.push(`${at}: ${k} ${i + 1} numbers "${numbers(x)}" vs "${numbers(e.recipe[k][i])}"`) })
    }
  }
  words[lang].push([plain([d.answer, ...(d.recipe ? [...d.recipe.ingredients, ...d.recipe.steps] : []), ...d.sections.flat(), ...d.faqs.flatMap((f) => [f.q, f.a])].join(' ')), d.kind, d.path])
}
for (const d of sets.en) if (!sets.hi.some((x) => x.path === d.path)) bad.push(`${d.path}: no Hindi page`)

const out = [...sets.en, ...sets.hi].map((d) => {
  const sib = sets.en.filter((x) => x.kind !== 'hub' && x.path.split('/')[2] === d.path.split('/')[2]).map((x) => x.path), i = sib.indexOf(d.path)
  const img = images[d.image], ai = !img?.page
  // Photo credits are a licence condition: they show at the foot of the page with a link to the original.
  const credit = ai ? { title: d.lang === 'hi' ? 'मुख्य तस्वीर: AI से बनी' : 'Main picture: AI-generated', url: 'https://motx.in/editorial-policy' }
    : { title: `${d.lang === 'hi' ? 'फोटो' : 'Photo'}: ${img.artist}, ${img.licence}, ${d.lang === 'hi' ? 'क्रॉप की गई' : 'cropped'}`, url: img.page }
  return {
    path: d.path, lang: d.lang, kind: d.kind, title: d.title, accent: d.accent ?? null, dek: d.dek, image: d.image, alt: img?.[d.lang], tag: TAG[d.lang][d.kind], label: d.label, place: '', posterWord: d.posterWord,
    metaTitle: d.metaTitle, description: d.description, answer: d.answer, recipe: d.recipe ?? null,
    sections: d.sections.map(([heading, body]) => ({ heading, body: toBlocks(body), image: null, imageAlt: null })), faqs: d.faqs,
    related: d.kind === 'hub' ? [] : [1, 2, 3, 4].map((n) => sib[(i + n) % sib.length]), sources: [...d.sources, credit], published: today, updated: today,
  }
})
const flag = process.argv.indexOf('--docs')
if (flag > 0) writeFileSync(process.argv[flag + 1], JSON.stringify(out))
let n = 0
const keyed = (t, l) => l.map((x) => ({ _type: t, _key: `d${n++}`, ...x }))
writeFileSync('content-dishes.ndjson', out.map(({ lang, image, alt, recipe, sections, faqs, sources, ...d }) => JSON.stringify({
  _id: `drafts.story-${lang}${d.path.replaceAll('/', '-')}`, _type: 'story', language: lang, ...d,
  image: { _type: 'image', alt, _sanityAsset: `image@file://${resolve(DIR, 'img', `${image}.jpg`)}` }, ...(recipe && { recipe }),
  sections: keyed('section', sections.map(({ heading, body }) => ({ heading, body }))), faqs: keyed('faq', faqs), sources: keyed('source', sources),
})).join('\n') + '\n')
for (const l of ['en', 'hi']) { const w = words[l].filter((x) => x[1] !== 'hub').sort((a, b) => a[0] - b[0]); console.log(`${l}: ${words[l].length} pages (${words[l].length - w.length} hubs). Words: min ${w[0]?.[0]} ${w[0]?.[2]}, median ${w[w.length >> 1]?.[0]}, max ${w.at(-1)?.[0]}`) }
console.log(bad.length ? `${bad.length} problems\n${bad.join('\n')}` : 'Content checks passed')
process.exitCode = bad.length ? 1 : 0
