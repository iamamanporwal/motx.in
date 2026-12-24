import type { ServerResponse } from 'node:http'

/** CDN-cached for an hour, then refreshed in the background. */
export function send(res: ServerResponse, type: string, body: string) {
  res.setHeader('Content-Type', `${type}; charset=utf-8`)
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')
  res.write(body)
  res.end()
  return { props: {} }
}
export const esc = (s: string) => s.replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`)
