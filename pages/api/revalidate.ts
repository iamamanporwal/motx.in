import { createHmac, timingSafeEqual } from 'node:crypto'
import type { IncomingMessage } from 'node:http'
import type { NextApiRequest, NextApiResponse } from 'next'
import { getIndex, hubPages } from '../../lib/content.ts'
import { abs, href, LANGS, site, type Lang } from '../../lib/site.ts'

// Sanity needs the untouched body so the signature can be checked.
export const config = { api: { bodyParser: false } }

const read = async (req: IncomingMessage) => {
  const parts: Buffer[] = []
  let size = 0
  for await (const c of req) {
    size += (c as Buffer).length
    if (size > 100_000) throw new Error('too large')
    parts.push(c as Buffer)
  }
  return Buffer.concat(parts).toString('utf8')
}

/** Header format: t=<ms timestamp>,v1=<base64url HMAC-SHA256 of "timestamp.body"> */
function valid(header: string, body: string, secret: string) {
  const m = /^t=(\d+),\s*v1=([\w-]+)$/.exec(header)
  if (!m || Math.abs(Date.now() - Number(m[1])) > 5 * 60_000) return false
  const want = createHmac('sha256', secret).update(`${m[1]}.${body}`).digest()
  const got = Buffer.from(m[2], 'base64url')
  return want.length === got.length && timingSafeEqual(want, got)
}

/** Numbered pages refreshed per hub on each publish; anything deeper waits for the daily refresh. */
const MAX_PAGES = 20
const AT_ONCE = 8

/** Webhook projection: {path, language, related} */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const secret = process.env.REVALIDATE_SECRET
  if (req.method !== 'POST' || !secret) return res.status(404).end()
  let body: string
  try { body = await read(req) } catch { return res.status(413).end() }
  if (!valid(String(req.headers['sanity-webhook-signature'] ?? ''), body, secret)) return res.status(401).json({ error: 'bad signature' })

  let doc: { path?: string; language?: Lang; related?: string[] }
  try { doc = JSON.parse(body) } catch { return res.status(400).end() }
  if (!doc.path || !/^(\/[a-z0-9-]+)+$/.test(doc.path) || !LANGS.includes(doc.language as Lang)) return res.status(400).json({ error: 'path and language required' })

  const lang = doc.language as Lang
  const parts = doc.path.slice(1).split('/')
  const targets = new Set([
    href(lang, doc.path),
    href(lang === 'en' ? 'hi' : 'en', doc.path), // its hreflang tag may have changed
    ...parts.slice(0, -1).map((_, i) => href(lang, `/${parts.slice(0, i + 1).join('/')}`)),
    ...(doc.related ?? []).slice(0, 10).map((p) => href(lang, p)),
  ])
  // One new story moves every later one along, so pages 2, 3... of its hubs change too.
  // One page past the end is included: after a deletion it has to disappear.
  try {
    const pages = hubPages(await getIndex(), lang)
    for (let i = doc.path.lastIndexOf('/'); i > 0; i = doc.path.lastIndexOf('/', i - 1)) {
      const hub = doc.path.slice(0, i), n = pages.get(hub)
      if (n) for (let p = 2; p <= Math.min(n + 1, MAX_PAGES); p++) targets.add(href(lang, `${hub}/page/${p}`))
    }
  } catch (e) { console.error('Could not list the numbered pages to refresh', e) }

  const revalidated: string[] = []
  const queue = [...targets]
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    for (let p = queue.shift(); p; p = queue.shift()) {
      try { await res.revalidate(p, { unstable_onlyGenerated: false }); revalidated.push(p) } catch { /* left out of the reply */ }
    }
  }))

  const key = process.env.INDEXNOW_KEY
  if (key) {
    // Tells Bing (and engines that use its index) within minutes. Failure is harmless.
    await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ host: new URL(site.url).host, key, keyLocation: `${site.url}/indexnow.txt`, urlList: [abs(lang, doc.path)] }),
    }).catch(() => {})
  }
  return res.json({ revalidated })
}
