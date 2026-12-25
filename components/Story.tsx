import type { ReactNode } from 'react'
import { plain } from '../lib/blocks.ts'
import { abs, href, type Lang } from '../lib/site.ts'
import { name, pageSchema } from '../lib/schema.ts'
import type { Block, Card, Page } from '../lib/types.ts'
import { ui } from '../lib/ui.ts'
import { Tickets } from './Cta'
import { Arrow } from './Icons'
import { Layout } from './Layout'
import { Pager } from './Pager'
import { ogImage, Pic } from './Pic'
import { Seo } from './Seo'

const SW = ['teal', 'red', 'yellow'] as const
/** Artwork that already has the torn-brush edge painted in. */
const EDGED = new Set(['b-hero', 'm-hero', 'm-fort', 'hero', 'fort'])
const isIllustration = (img: string) => !img.startsWith('https://')

function Rich({ blocks, lang }: { blocks: Block[]; lang: Lang }) {
  const inline = (b: Block) => b.children.map((s, i) => {
    let n: ReactNode = s.text
    for (const m of s.marks ?? []) {
      const link = b.markDefs?.find((d) => d._key === m)
      if (m === 'strong') n = <strong>{n}</strong>
      else if (m === 'em') n = <em>{n}</em>
      else if (link && /^(\/(?!\/)|https?:|mailto:|tel:|#)/.test(link.href)) n = <a href={link.href.startsWith('/') ? href(lang, link.href) : link.href}>{n}</a>
    }
    return <span key={s._key ?? i}>{n}</span>
  })
  const out: ReactNode[] = []
  for (let i = 0; i < blocks.length; i++) {
    const kind = blocks[i].listItem
    if (!kind) { out.push(<p key={i}>{inline(blocks[i])}</p>); continue }
    const from = i
    while (blocks[i + 1]?.listItem === kind) i++
    const items = blocks.slice(from, i + 1).map((b, k) => <li key={k}>{inline(b)}</li>)
    out.push(kind === 'number' ? <ol key={from}>{items}</ol> : <ul key={from}>{items}</ul>)
  }
  return <>{out}</>
}

function CardLink({ c, lang }: { c: Card; lang: Lang }) {
  return (
    <a className="mini" href={href(lang, c.path)}>
      <Pic name={c.image} alt="" sizes="(max-width: 959px) 42vw, min(27vw, 420px)" />
      <span className="mt">
        {c.tag && <span className={c.path.startsWith('/explore') ? 'tag' : 'tag or'}>{c.tag}</span>}
        <h3>{name(c)}</h3><span className="txt">{c.dek}</span><Arrow />
      </span>
    </a>
  )
}

export function Story({ lang, page }: { lang: Lang; page: Page }) {
  const { doc, crumbs, related, children, topics, pageNo, pages, twin } = page
  const t = ui[lang]
  const full = name(doc)
  const hero = doc.hero || doc.image
  const isHub = doc.kind === 'hub'
  const selfPath = pageNo > 1 ? `${doc.path}/page/${pageNo}` : doc.path
  const r = doc.recipe
  const words = [doc.answer, ...doc.sections.map((s) => plain(s.body)), ...(r ? [...r.steps, ...r.ingredients] : []), ...(doc.days ?? []).map((d) => d.text), ...(doc.faqs ?? []).map((f) => f.q + f.a)].join(' ').split(/\s+/).length
  const minutes = Math.max(1, Math.round(words / 200))
  const toc = [
    ...(r ? [['ingredients', t.ingredients], ['method', t.method]] : []),
    ...(doc.days?.length ? [['days', t.dayByDay]] : []),
    ...doc.sections.map((s, i) => [`s${i + 1}`, s.heading]),
    ...(doc.faqs?.length ? [['faq', t.faq]] : []),
  ]
  const Head = ({ id, children: c }: { id: string; children: ReactNode }) => { const k = toc.findIndex(([x]) => x === id); return <h2 id={id} className={k === 0 ? 'hd' : 'hi-i'}>{c}<i className={`sw ${SW[k % 3]}`} /></h2> }
  const word = doc.posterWord || t.posterDefault
  const date = new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', { dateStyle: 'long', timeZone: 'Asia/Kolkata' }).format(new Date(doc.updated))
  // Section hubs have headline titles ('Taste the'), so breadcrumbs use the menu label instead.
  const section: Record<string, string> = { '/explore': t.explore, '/food': t.food, '/journeys': t.journeys, '/culture': t.culture }
  const thin = isHub && children.length === 0

  return (
    <Layout lang={lang} path={doc.path} twin={twin}>
      <Seo lang={lang} path={selfPath} title={pageNo > 1 ? `${doc.metaTitle} (${t.page} ${pageNo})` : doc.metaTitle} description={doc.description} image={ogImage(hero)}
        type={isHub || doc.kind === 'page' ? 'website' : 'article'} twin={twin && pageNo === 1} noindex={thin} schema={pageSchema(lang, page)}
        published={isHub || doc.kind === 'page' ? undefined : doc.published} updated={isHub || doc.kind === 'page' ? undefined : doc.updated} />
      <article className="story">
        <header className="bhero">
          <Pic name={hero} alt={doc.alt} priority sizes="(max-width: 959px) 80vw, min(81vw, 1290px)" className={hero === 'm-fort' ? 'art fade' : EDGED.has(hero) ? 'art' : `art edge${hero === 'm-thali' ? ' right' : ''}`} />
          <nav className="crumbs" aria-label="Breadcrumb">
            <ol>
              {(crumbs.length ? crumbs : [{ path: '/', title: 'MOTX' }]).map((c) => <li key={c.path}><a href={href(lang, c.path)}>{section[c.path] ?? c.title}</a></li>)}
              <li aria-current="page">{section[doc.path] ?? page.label}</li>
            </ol>
          </nav>
          <h1 className={full.length > 34 ? 'long' : undefined}><span className="hd">{doc.title} </span>{doc.accent && <em className="hi-i">{doc.accent}</em>}</h1>
          <i className="sw red" />
          <p className="dek">{doc.dek}</p>
          {doc.kind !== 'page' && !isHub && <p className="meta">{doc.place && `${doc.place} · `}<span>{minutes} {t.minRead}</span></p>}
        </header>

        <div className="cols">
          {toc.length > 1 && (
            <nav className="toc" aria-label={t.onPage}><h2>{t.onPage}</h2><ul>{toc.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ul></nav>
          )}
          <div className="body">
            <p className="answer">{doc.answer}</p>
            {r && (
              <>
                <dl className="facts">
                  <div><dt>{t.serves}</dt><dd>{r.yield}</dd></div>
                  <div><dt>{t.prep}</dt><dd>{r.prep} {t.min}</dd></div>
                  {r.cook > 0 && <div><dt>{t.cook}</dt><dd>{r.cook} {t.min}</dd></div>}
                  <div><dt>{t.total}</dt><dd>{r.prep + r.cook} {t.min}</dd></div>
                </dl>
                <section><Head id="ingredients">{t.ingredients}</Head><ul className="ing">{r.ingredients.map((x) => <li key={x}>{x}</li>)}</ul></section>
                <section><Head id="method">{t.method}</Head><ol className="steps">{r.steps.map((x, i) => <li key={x} id={`step-${i + 1}`}>{x}</li>)}</ol></section>
              </>
            )}
            {doc.days && doc.days.length > 0 && (
              <section><Head id="days">{t.dayByDay}</Head>
                <ol className="days">{doc.days.map((d, i) => <li key={d.title}><h3><small>{t.day} {i + 1}</small> {d.title}</h3><p>{d.text}</p></li>)}</ol>
              </section>
            )}
            {doc.sections.map((s, i) => (
              <section key={s.heading}>
                <Head id={`s${i + 1}`}>{s.heading}</Head>
                <Rich blocks={s.body} lang={lang} />
                {s.image && <Pic name={s.image} alt={s.imageAlt ?? ''} sizes="(max-width: 959px) 92vw, min(49vw, 782px)" className="fig" />}
              </section>
            ))}
            {topics.length > 0 && (
              <section className="topics">
                <h2 id="topics" className="hi-i">{t.topics}<i className="sw teal" /></h2>
                {topics.map((g) => (
                  <details key={g.path} open={g.path === doc.path}>
                    <summary><h3>{section[g.path] ?? g.title}</h3><span>{g.items.length}</span></summary>
                    <ul>
                      {g.items.map((s) => <li key={s.path}><a href={href(lang, s.path)}>{s.title}</a></li>)}
                      {g.path !== doc.path && <li><a href={href(lang, g.path)}><strong>{t.topicPage}: {g.title}</strong></a></li>}
                    </ul>
                  </details>
                ))}
                <h2 className="hi-i">{t.latest}<i className="sw red" /></h2>
              </section>
            )}
            {isHub && children.length > 0 && (
              <div className="grid" id="stories">{children.map((c) => <CardLink key={c.path} c={c} lang={lang} />)}</div>
            )}
            {pages > 1 && <Pager lang={lang} path={doc.path} pageNo={pageNo} pages={pages} />}
            {doc.faqs && doc.faqs.length > 0 && (
              <section><Head id="faq">{t.faq}</Head><div className="faq">{doc.faqs.map((f) => <div key={f.q}><h3>{f.q}</h3><p>{f.a}</p></div>)}</div></section>
            )}
            {!isHub && doc.kind !== 'page' && (
              <footer className="byline">
                <p>{t.by} {doc.author ? (doc.author.url ? <a href={doc.author.url} rel="author">{doc.author.name}</a> : doc.author.name) : <a href={href(lang, '/editorial-policy')} rel="author">{t.desk}</a>}{doc.author?.role && `, ${doc.author.role}`} · {t.updated} <time dateTime={doc.updated}>{date}</time></p>
                {doc.author?.bio && <p>{doc.author.bio}</p>}
                {doc.sources && doc.sources.length > 0 && <p>{t.sources}: {doc.sources.map((s, i) => <span key={s.url}>{i > 0 && ', '}<a href={s.url} rel="noopener">{s.title}</a></span>)}</p>}
                {isIllustration(doc.image) && <p>{t.illustration}</p>}
              </footer>
            )}
          </div>
          <aside className="poster" aria-label={`${t.poster[0]} ${word} ${t.poster[1]}`}>
            <Pic name="poster" alt="" sizes="(max-width: 959px) 86vw, min(27vw, 420px)" className="art" />
            <p className="pt"><em>{t.poster[0]}</em> <em className={word.length > 7 ? 'w sm' : 'w'}>{word}</em> <em>{t.poster[1]}</em></p>
            <p className="pd">{t.posterText}</p>
            <Tickets lang={lang} about={`${full} ${abs(lang, doc.path)}`} where="poster" long />
          </aside>
        </div>
      </article>

      <section className="band">
        <Pic name="band" alt="" sizes="(max-width: 959px) 200vw, min(100vw, 1600px)" className="art" />
        <p className="hi-i">{t.band} <em>{t.bandEm}</em><i className="sw teal" /></p>
        <Tickets lang={lang} about={`${full} ${abs(lang, doc.path)}`} where="band" />
      </section>

      {related.length > 0 && (
        <section className="more"><h2 className="hi-i">{t.more}</h2><div className="grid">{related.map((c) => <CardLink key={c.path} c={c} lang={lang} />)}</div></section>
      )}
    </Layout>
  )
}
