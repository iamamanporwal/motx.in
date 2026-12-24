import type { ReactNode } from 'react'
import { href, LANGS, site, type Lang } from '../lib/site.ts'
import { ui } from '../lib/ui.ts'
import { HeaderLogo, Social } from './Icons'

const MAIN = ['explore', 'food', 'journeys', 'culture'] as const

export function Layout({ lang, path, twin = true, children }: { lang: Lang; path: string; twin?: boolean; children: ReactNode }) {
  const t = ui[lang]
  const links = MAIN.map((k) => {
    const on = path === `/${k}` || path.startsWith(`/${k}/`)
    return <a key={k} href={href(lang, `/${k}`)} aria-current={on ? (path === `/${k}` ? 'page' : 'true') : undefined}>{t[k]}</a>
  })
  return (
    <div className={`site ${lang}`}>
      <a className="skip" href="#main">{t.skip}</a>
      <header className="top">
        <a className="brand" href={href(lang, '/')} aria-label={t.home}><HeaderLogo /></a>
        <nav className="nav" aria-label={t.nav}>{links}</nav>
        <nav className="lang" aria-label={t.langNav}>
          {LANGS.map((l, i) => (
            <span key={l}>
              {i > 0 && <span aria-hidden="true"> / </span>}
              <a href={href(l, twin || l === lang ? path : '/')} hrefLang={l} lang={l} aria-current={l === lang ? 'true' : undefined}>{l === 'en' ? 'EN' : 'हिंदी'}</a>
            </span>
          ))}
        </nav>
        <details className="menu">
          <summary aria-label={t.menu}><b /></summary>
          <nav aria-label={t.menu}>
            {links}
            <a href={href(lang, '/about')}>{t.about}</a>
            <a href={href(lang, '/contact')}>{t.contact}</a>
          </nav>
        </details>
      </header>
      <main id="main">{children}</main>
      <footer className="foot">
        <a className="brand" href={href(lang, '/')} aria-label={t.home}><img className="full" src="/img/logo-full.webp" width="640" height="226" alt="" loading="lazy" /></a>
        <p className="motto">{t.foot.map((x) => <span key={x}>{x}</span>)}<em>{t.footEm}</em></p>
        <nav className="fnav" aria-label={t.footerNav}>{links}</nav>
        <ul className="social">
          {Object.entries(site.social).map(([n, url]) => (
            <li key={n}>{url ? <a href={url} rel="me noopener" aria-label={n}><Social name={n} /></a> : <span className="off"><Social name={n} /></span>}</li>
          ))}
          <li className="bm"><a href={href(lang, '/explore')} aria-label={t.all}><Social name="Bookmark" /></a></li>
        </ul>
        <nav className="legal" aria-label={t.about}>
          {([['/about', t.about], ['/editorial-policy', t.policy], ['/contact', t.contact], ['/privacy', t.privacy]] as const).map(([p, l]) => <a key={p} href={href(lang, p)}>{l}</a>)}
        </nav>
      </footer>
    </div>
  )
}
