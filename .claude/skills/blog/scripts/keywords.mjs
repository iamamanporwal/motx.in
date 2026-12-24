// What people really type and say: Google autocomplete for each seed, widened with question,
// voice, price and Hinglish patterns. Free, no key.
// Usage: node .claude/skills/blog/scripts/keywords.mjs "taxi in palghar" "vasai to pune cab" [--hi] [--json out.json]
import { writeFileSync } from 'node:fs'
const args = process.argv.slice(2)
const hi = args.includes('--hi')
const j = args.indexOf('--json'), out = j >= 0 ? args[j + 1] : null
const seeds = args.filter((a, i) => !a.startsWith('--') && !(j >= 0 && i === j + 1))
if (!seeds.length) { console.error('Give at least one topic in quotes'); process.exit(1) }
const wrap = hi
  ? [(s) => s, (s) => `${s} का किराया`, (s) => `${s} कैसे`, (s) => `${s} कितना`]
  : [(s) => s, (s) => `${s} near me`, (s) => `${s} price`, (s) => `${s} how`, (s) => `${s} which`, (s) => `how to ${s}`, (s) => `best ${s}`, (s) => `${s} contact number`, (s) => `${s} kitna`]
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const found = new Map()
let failed = 0
const jobs = seeds.flatMap((seed) => wrap.map((w) => [seed, w(seed)]))
await Promise.all(Array.from({ length: 3 }, async () => { while (jobs.length) {
  const [seed, q] = jobs.shift()
  const url = `https://suggestqueries.google.com/complete/search?client=firefox&gl=in&hl=${hi ? 'hi' : 'en'}&ie=utf8&oe=utf8&q=${encodeURIComponent(q)}`
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(8000) })
    if (!r.ok) throw new Error(r.status)
    const [, list] = await r.json()
    list.forEach((k, i) => { const e = found.get(k) ?? { keyword: k, seen: 0, best: 99, seed }; e.seen++; e.best = Math.min(e.best, i + 1); found.set(k, e) })
  } catch { failed++ }
  await wait(250)
} }))
const QUESTION = /^(how|what|which|where|when|is|are|can|do|does|why|who)\b|kitna|kaise|kahan|कैसे|कितना|कहाँ|क्या/i
const kind = (k) => QUESTION.test(k) ? 'question' : /near me|nearby|पास/i.test(k) ? 'near me' : /fare|price|rate|cost|cheap|किराया/i.test(k) ? 'price' : /number|booking|book|contact|hire|rent/i.test(k) ? 'booking' : 'topic'
const rows = [...found.values()].map((e) => ({ ...e, type: kind(e.keyword) })).sort((a, b) => b.seen - a.seen || a.best - b.best)
for (const t of ['question', 'near me', 'price', 'booking', 'topic']) {
  const g = rows.filter((r) => r.type === t)
  if (g.length) console.log(`\n## ${t} (${g.length})\n${g.slice(0, 40).map((r) => `- ${r.keyword}`).join('\n')}`)
}
if (failed) console.log(`\n${failed} lookups failed; results are partial.`)
if (out) writeFileSync(out, JSON.stringify(rows, null, 1))
