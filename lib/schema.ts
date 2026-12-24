import { abs, site, type Lang } from './site.ts'
import { ui } from './ui.ts'
import { ogImage } from '../components/Pic'
import type { Card, Page } from './types.ts'

const full = (u: string) => (u.startsWith('/') ? site.url + u : u)
const ORG = `${site.url}/#org`
const SITE = `${site.url}/#site`
const iso = (min: number) => `PT${Math.floor(min / 60) ? `${Math.floor(min / 60)}H` : ''}${min % 60 || !min ? `${min % 60}M` : ''}`

const org = {
  '@type': 'Organization', '@id': ORG, name: site.name, alternateName: [site.legalName, site.tagline], url: `${site.url}/`,
  logo: { '@type': 'ImageObject', url: `${site.url}/icon-512.png`, width: 512, height: 512 },
  sameAs: Object.values(site.social).filter(Boolean),
  ...(site.phone && { contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', telephone: `+${site.phone}`, areaServed: 'IN', availableLanguage: ['en', 'hi'] } }),
}
const website = (lang: Lang) => ({ '@type': 'WebSite', '@id': SITE, name: site.name, alternateName: site.legalName, url: `${site.url}/`, inLanguage: ['en-IN', 'hi-IN'], publisher: { '@id': ORG }, description: lang === 'hi' ? 'भारत की यात्रा, खाना और संस्कृति' : site.tagline })
const list = (lang: Lang, cards: Card[]) => ({
  '@type': 'ItemList',
  itemListElement: cards.map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(lang, c.path), name: name(c) })),
})
export const name = (c: Pick<Card, 'title' | 'accent'>) => [c.title, c.accent].filter(Boolean).join(' ')

export const homeSchema = (lang: Lang, title: string, description: string) => ({
  '@context': 'https://schema.org',
  '@graph': [org, website(lang), { '@type': 'WebPage', '@id': `${abs(lang, '/')}#page`, url: abs(lang, '/'), name: title, description, inLanguage: `${lang}-IN`, isPartOf: { '@id': SITE }, about: { '@id': ORG } }],
})

export function pageSchema(lang: Lang, p: Page) {
  const { doc } = p
  const url = abs(lang, doc.path)
  const id = (s: string) => `${url}#${s}`
  const img = full(ogImage(doc.hero || doc.image))
  const author = doc.author
    ? { '@type': doc.author.isPerson ? 'Person' : 'Organization', name: doc.author.name, ...(doc.author.role && { jobTitle: doc.author.role }), ...(doc.author.url && { url: doc.author.url }) }
    : { '@type': 'Organization', name: ui[lang].desk, url: abs(lang, '/editorial-policy'), parentOrganization: { '@id': ORG } }
  const base = { name: name(doc), description: doc.description, image: img, inLanguage: `${lang}-IN` }
  const dated = { datePublished: doc.published, dateModified: doc.updated, author, publisher: { '@id': ORG } }
  const place = doc.kind === 'destination' && { '@type': 'TouristDestination', '@id': id('place'), name: doc.posterWord && !doc.geo ? doc.posterWord : doc.metaTitle.split(/[:：]/)[0], description: doc.answer, image: img, url, ...(doc.geo && { geo: { '@type': 'GeoCoordinates', latitude: doc.geo.lat, longitude: doc.geo.lng } }) }

  const main: object[] =
    doc.kind === 'hub' ? [{ '@type': 'CollectionPage', '@id': id('page'), url, ...base, isPartOf: { '@id': SITE }, mainEntity: list(lang, p.children) }]
    : doc.kind === 'page' ? [{ '@type': doc.path === '/about' ? 'AboutPage' : doc.path === '/contact' ? 'ContactPage' : 'WebPage', '@id': id('page'), url, ...base, isPartOf: { '@id': SITE } }]
    : doc.kind === 'recipe' && doc.recipe ? [{
        '@type': 'Recipe', '@id': id('recipe'), ...base, ...dated, name: doc.metaTitle.split(/[:：]/)[0].replace(/ (Recipe|रेसिपी)$/, ''), mainEntityOfPage: url,
        recipeYield: doc.recipe.yield, recipeCuisine: doc.recipe.cuisine, recipeCategory: doc.recipe.category,
        prepTime: iso(doc.recipe.prep), cookTime: iso(doc.recipe.cook), totalTime: iso(doc.recipe.prep + doc.recipe.cook),
        recipeIngredient: doc.recipe.ingredients,
        recipeInstructions: doc.recipe.steps.map((text, i) => ({ '@type': 'HowToStep', position: i + 1, text, url: `${url}#step-${i + 1}` })),
      }]
    : [
        { '@type': 'Article', '@id': id('article'), headline: name(doc), ...base, ...dated, mainEntityOfPage: url, ...(place && { about: { '@id': id('place') } }) },
        ...(place ? [place] : []),
        ...(doc.kind === 'itinerary' && doc.days ? [{ '@type': 'TouristTrip', '@id': id('trip'), ...base, provider: { '@id': ORG }, itinerary: { '@type': 'ItemList', itemListElement: doc.days.map((d, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'TouristAttraction', name: d.title, description: d.text } })) } }] : []),
        ...(doc.kind === 'package' ? [{ '@type': 'Service', '@id': id('service'), ...base, serviceType: doc.metaTitle.split(/[:：]/)[0], areaServed: doc.place, provider: { '@id': ORG }, url }] : []),
      ]

  return {
    '@context': 'https://schema.org',
    '@graph': [
      org, website(lang), ...main,
      { '@type': 'BreadcrumbList', '@id': id('crumbs'), itemListElement: [{ path: '/', title: site.name }, ...p.crumbs, { path: doc.path, title: p.label }].map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.title, item: abs(lang, c.path) })) },
      ...(doc.faqs?.length ? [{ '@type': 'FAQPage', '@id': id('faq'), mainEntity: doc.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }] : []),
    ],
  }
}
