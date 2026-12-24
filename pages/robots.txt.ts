import type { GetServerSideProps } from 'next'
import { site } from '../lib/site.ts'
import { send } from '../lib/xml.ts'

// Search and AI-answer crawlers are all welcome: being quoted is part of the plan.
// A named group replaces the "*" group for that bot, so every group repeats the same rules.
const AI = ['OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'PerplexityBot', 'Perplexity-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'Google-Extended', 'Applebot-Extended']
const rules = 'Allow: /\nDisallow: /api/\n'

export const getServerSideProps: GetServerSideProps = async ({ res }) =>
  send(res, 'text/plain', `User-agent: *\n${rules}\n${AI.map((a) => `User-agent: ${a}`).join('\n')}\n${rules}\nSitemap: ${site.url}/sitemap.xml\n`)
export default function Robots() { return null }
