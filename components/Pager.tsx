import { href, type Lang } from '../lib/site.ts'
import { ui } from '../lib/ui.ts'
import { Arrow } from './Icons'

/** First, last and the pages around the current one; 0 marks a gap. Never more than seven items. */
export function pageList(pageNo: number, pages: number): number[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1)
  if (pageNo <= 4) return [1, 2, 3, 4, 5, 0, pages]
  if (pageNo >= pages - 3) return [1, 0, pages - 4, pages - 3, pages - 2, pages - 1, pages]
  return [1, 0, pageNo - 1, pageNo, pageNo + 1, 0, pages]
}

/** Previous, 1 2 3 ..., Next. Plain links, so it needs no JavaScript and search engines can follow it. */
export function Pager({ lang, path, pageNo, pages }: { lang: Lang; path: string; pageNo: number; pages: number }) {
  const t = ui[lang]
  // #stories skips the page header, so readers land on the next set of stories.
  const to = (n: number) => `${href(lang, n === 1 ? path : `${path}/page/${n}`)}#stories`
  return (
    <nav className="pager" aria-label={t.pager}>
      {pageNo > 1 && <a className="ticket" rel="prev" href={to(pageNo - 1)}><i><Arrow /></i><span>{t.prev}</span></a>}
      <ol className="nums">
        {pageList(pageNo, pages).map((n, i) => (
          <li key={n || `gap${i}`} className={n ? undefined : 'gap'} aria-hidden={n ? undefined : true}>
            {n ? <a className="ticket num" href={to(n)} aria-label={`${t.page} ${n}`} aria-current={n === pageNo ? 'page' : undefined}><span>{n}</span></a> : '…'}
          </li>
        ))}
      </ol>
      {pageNo < pages && <a className="ticket" rel="next" href={to(pageNo + 1)}><i><Arrow /></i><span>{t.next}</span></a>}
    </nav>
  )
}
