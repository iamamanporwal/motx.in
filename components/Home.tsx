import type { ReactNode } from 'react'
import { href, type Lang } from '../lib/site.ts'
import { home } from '../lib/home.ts'
import { homeSchema } from '../lib/schema.ts'
import { Arrow } from './Icons'
import { Layout } from './Layout'
import { ogImage, Pic } from './Pic'
import { Seo } from './Seo'
import { Slides } from './Slides'

const lines = (s: string) => s.split('|').map((x, i) => <span key={x} className="ln">{i > 0 && ' '}{x}</span>)

export function Home({ lang }: { lang: Lang }) {
  const t = home[lang]
  const to = (p: string) => href(lang, p)
  const Cta = ({ p, children }: { p: string; children: ReactNode }) => <a className="cta ticket" href={to(p)}><i><Arrow /></i><span>{children}</span></a>
  return (
    <Layout lang={lang} path="/">
      <Seo lang={lang} path="/" title={t.metaTitle} description={t.description} image={ogImage('hero')} type="website" schema={homeSchema(lang, t.metaTitle, t.description)} />
      <div className="home">
        <section className="hero">
          <Slides lang={lang} />
          <h1><span className="hd">{t.h[0]} </span><em className="hi-i">{t.h[1]} </em><span className="hd">{t.h[2]}</span></h1>
          <i className="sw red" />
          <p className="tagline" lang={t.taglineLang}>{t.tagline}</p>
          <p className="lead">{t.lead}</p>
          <Cta p="/explore">{t.heroCta}</Cta>
        </section>

        <section className="travel">
          <h2><span className="hd">{t.travel[0]} </span><em className="hi-i">{t.travel[1]}</em></h2>
          <i className="sw red" />
          <p className="sub">{t.travelText}</p>
          <a className="fort" href={to('/explore/maharashtra/sindhudurg-fort')}>
            <Pic name="fort" mobile="m-fort" alt={t.fortAlt} sizes="(max-width: 959px) 74vw, min(50vw, 788px)" className="art" />
            <span className="cap"><span className="tag">{t.fortTag}</span><h3>{lines(t.fort)}</h3><span className="txt">{t.fortText}</span></span><Arrow />
          </a>
          <a className="village" href={to('/explore/maharashtra/konkani-village-life')}>
            <Pic name="village" alt={t.villageAlt} sizes="(max-width: 959px) 50vw, min(24vw, 383px)" className="art" />
            <span className="tag or">{t.villageTag}</span><h3>{lines(t.village)}</h3><Arrow />
          </a>
        </section>

        <section className="taste">
          <Pic name="thali" mobile="m-thali" alt={t.foodAlt} sizes="(max-width: 559px) 130vw, min(100vw, 1600px)" className="art" />
          <h2><span className="deva" lang={t.foodLang[0]}>{t.food[0]} </span><em className="hi-i" lang={t.foodLang[1]}>{t.food[1]}</em></h2>
          <p className="sub">{t.foodText}</p>
          <Cta p="/food">{t.foodCta}</Cta>
          <a className="feature" href={to('/food/maharashtrian/maharashtrian-thali')}>
            <span className="tag">{t.thaliTag}</span><h3>{lines(t.thali)}</h3><span className="txt">{t.thaliText}</span><Arrow />
          </a>
        </section>

        <section className="trips">
          <h2><span className="hd">{t.journeys[0]} </span><span className="hd two">{t.journeys[1]} <em className="hi-i">{t.journeys[2]}</em></span></h2>
          <i className="sw teal" />
          <p className="sub">{t.journeysText}</p>
          <a className="card one" href={to('/journeys/maharashtra-escapes')}>
            <Pic name="escapes" mobile="m-escapes" alt={t.escapesAlt} sizes="(max-width: 959px) 62vw, min(35vw, 556px)" className="art" />
            <span className="cap"><h3>{t.escapes}</h3><span className="txt">{t.escapesText}</span></span><Arrow />
          </a>
          <a className="card two" href={to('/journeys/corporate-group-travel')}>
            <Pic name="team" mobile="m-team" alt={t.teamAlt} sizes="(max-width: 959px) 62vw, min(32vw, 508px)" className="art" />
            <span className="cap"><h3>{t.team}</h3><span className="txt">{t.teamText}</span></span><Arrow />
          </a>
        </section>

        <section className="motion">
          <h2><span className="hd">{t.culture[0]} </span><em className="hi-i">{t.culture[1]}</em></h2>
          <i className="sw red" />
          <p className="sub">{t.cultureText}</p>
          <Cta p="/culture">{t.cultureCta}</Cta>
          <Pic name="singer" mobile="m-culture" alt={t.singerAlt} sizes="(max-width: 959px) 67vw, min(27vw, 420px)" className="art s" />
          <a className="sound" href={to('/culture/sound-of-maharashtra')}>
            <span className="tag or">{t.soundTag}</span><h3>{lines(t.sound)}</h3><span className="txt">{t.soundText}</span><Arrow />
          </a>
          <a className="g" href={to('/culture/ganeshotsav')}><Pic name="ganesh" alt={t.ganeshAlt} sizes="min(27vw, 423px)" className="art" /></a>
        </section>
      </div>
    </Layout>
  )
}
