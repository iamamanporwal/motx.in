import type { GetStaticPaths, GetStaticProps } from 'next'
import { Home } from '../components/Home'
import { Story } from '../components/Story'
import { getIndex, getPage, hubPages, REVALIDATE, usingSanity } from '../lib/content.ts'
import type { Lang } from '../lib/site.ts'
import type { Page } from '../lib/types.ts'

// Pages are plain HTML + CSS: no React runtime is sent to the browser.
export const config = { unstable_runtimeJS: false }

type Props = { lang: Lang; page: Page | null }

/** Newest pages are built ahead; the long tail is built on first visit and then cached like the rest. */
const PREBUILD = 500

export const pathsFor = (lang: Lang): GetStaticPaths => async () => {
  const all = await getIndex()
  const index = all.filter((e) => e.langs.includes(lang)).sort((a, b) => b.updated.localeCompare(a.updated))
  const listings = [...hubPages(all, lang)].flatMap(([path, n]) => Array.from({ length: n - 1 }, (_, i) => `${path}/page/${i + 2}`))
  return {
    paths: [{ params: { path: [] as string[] } }, ...[...index.slice(0, PREBUILD).map((e) => e.path), ...listings.slice(0, PREBUILD)].map((p) => ({ params: { path: p.slice(1).split('/') } }))],
    fallback: usingSanity ? 'blocking' : false,
  }
}
export const propsFor = (lang: Lang): GetStaticProps<Props> => async ({ params }) => {
  const segments = (params?.path as string[] | undefined) ?? []
  if (!segments.length) return { props: { lang, page: null }, revalidate: REVALIDATE }
  const page = await getPage(lang, segments)
  return page ? { props: { lang, page: JSON.parse(JSON.stringify(page)) }, revalidate: REVALIDATE } : { notFound: true, revalidate: REVALIDATE && 3600 }
}

export const getStaticPaths = pathsFor('en')
export const getStaticProps = propsFor('en')

export default function Route({ lang, page }: Props) {
  return page ? <Story lang={lang} page={page} /> : <Home lang={lang} />
}
