import { site, telLink, waLink, type Lang } from '../lib/site.ts'
import { ui } from '../lib/ui.ts'
import { Phone, WhatsApp } from './Icons'

/** Postcard-ticket buttons. A button is left out when its number is not configured. */
export function Tickets({ lang, about, where, long }: { lang: Lang; about: string; where: string; long?: boolean }) {
  const t = ui[lang]
  const wa = waLink(t.waText(about))
  const tel = telLink()
  return (
    <div className="tickets">
      {wa && <a className="ticket wa" href={wa} rel="nofollow" data-cta="WhatsApp" data-where={where}><i><WhatsApp /></i><span>{long ? t.enquire : t.wa}</span></a>}
      {tel && <a className="ticket" href={tel} data-cta="Call" data-where={where}><i><Phone /></i><span>{t.call}</span></a>}
      {!wa && !tel && site.email && <a className="ticket" href={`mailto:${site.email}`} data-cta="Email" data-where={where}><i>✉</i><span>{t.email}</span></a>}
    </div>
  )
}
