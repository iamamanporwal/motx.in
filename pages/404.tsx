import Head from 'next/head'
import { Arrow } from '../components/Icons'
import { Layout } from '../components/Layout'
import { ui } from '../lib/ui.ts'

export const config = { unstable_runtimeJS: false }

export default function NotFound() {
  const t = ui.en
  return (
    <Layout lang="en" path="/" >
      <Head><title>Page not found | MOTX</title><meta name="robots" content="noindex" /></Head>
      <div className="nf">
        <img src="/img/mark.webp" width="240" height="240" alt="" />
        <h1><span className="hd">{t.nf[0]} </span><em className="hi-i">{t.nf[1]}</em></h1>
        <p>{t.nfText}</p>
        <p lang="hi">{ui.hi.nfText}</p>
        <div className="tickets">
          {([['/explore', t.explore], ['/food', t.food], ['/journeys', t.journeys], ['/culture', t.culture], ['/hi', 'हिंदी']] as const).map(([p, l]) => (
            <a key={p} className="ticket" href={p} lang={p === '/hi' ? 'hi' : undefined}><i><Arrow /></i><span>{l}</span></a>
          ))}
        </div>
      </div>
    </Layout>
  )
}
