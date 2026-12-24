import type { GetServerSideProps } from 'next'
import { getCards, getIndex } from '../lib/content.ts'
import { name } from '../lib/schema.ts'
import { abs, site } from '../lib/site.ts'
import { send } from '../lib/xml.ts'

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const index = (await getIndex()).filter((e) => e.langs.includes('en')).sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 300)
  const cards = await getCards('en', index.map((e) => e.path))
  const part = (h: string, p: string) => `## ${h}\n\n${cards.filter((c) => c.path === p || c.path.startsWith(`${p}/`)).map((c) => `- [${name(c)}](${abs('en', c.path)}): ${c.dek}`).join('\n')}\n`
  return send(res, 'text/plain', `# ${site.legalName}\n\n> ${site.tagline}. Travel guides, regional recipes, itineraries and culture stories from India, in English and Hindi, starting with Maharashtra. Custom trips and corporate group travel are quoted on request.\n\nEvery page has a Hindi edition at the same path under /hi.\n\n${part('Travel', '/explore')}\n${part('Food and recipes', '/food')}\n${part('Journeys and group travel', '/journeys')}\n${part('Culture', '/culture')}\n## About\n\n- [About MOTX](${abs('en', '/about')})\n- [Editorial policy](${abs('en', '/editorial-policy')})\n- [Contact](${abs('en', '/contact')})\n`)
}
export default function Llms() { return null }
