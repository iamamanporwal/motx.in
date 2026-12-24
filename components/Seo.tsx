import Head from 'next/head'
import { abs, site, type Lang } from '../lib/site.ts'

export function Seo({ lang, path, title, description, image, type = 'article', twin = true, noindex, schema, published, updated }: {
  lang: Lang; path: string; title: string; description: string; image: string; type?: string; twin?: boolean; noindex?: boolean
  schema?: object; published?: string; updated?: string
}) {
  const url = abs(lang, path)
  const img = image.startsWith('/') ? site.url + image : image
  const t = title.includes(site.name) ? title : `${title} | ${site.name}`
  const other: Lang = lang === 'en' ? 'hi' : 'en'
  return (
    <Head>
      <title>{t}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1'} />
      {!noindex && <link rel="canonical" href={url} />}
      {!noindex && <link rel="alternate" hrefLang={lang} href={url} />}
      {!noindex && twin && <link rel="alternate" hrefLang={other} href={abs(other, path)} />}
      {!noindex && <link rel="alternate" hrefLang="x-default" href={twin ? abs('en', path) : url} />}
      <meta property="og:site_name" content={site.legalName} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={img} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:locale" content={`${lang}_IN`} />
      {twin && <meta property="og:locale:alternate" content={`${other}_IN`} />}
      {published && <meta property="article:published_time" content={published} />}
      {updated && <meta property="article:modified_time" content={updated} />}
      <meta name="twitter:card" content="summary_large_image" />
      {schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />}
    </Head>
  )
}
