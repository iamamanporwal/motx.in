const env = (v: string | undefined) => v?.trim() || ''

export const site = {
  name: 'MOTX',
  legalName: 'MOTX.in',
  tagline: 'Mela of Taste & Xperience',
  url: (env(process.env.NEXT_PUBLIC_SITE_URL) || 'https://motx.in').replace(/\/$/, ''),
  whatsapp: env(process.env.NEXT_PUBLIC_WHATSAPP).replace(/\D/g, ''),
  phone: env(process.env.NEXT_PUBLIC_PHONE).replace(/\D/g, ''),
  email: env(process.env.NEXT_PUBLIC_EMAIL),
  social: {
    Instagram: env(process.env.NEXT_PUBLIC_INSTAGRAM),
    YouTube: env(process.env.NEXT_PUBLIC_YOUTUBE),
    Spotify: env(process.env.NEXT_PUBLIC_SPOTIFY),
  },
  plausible: {
    domain: env(process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN),
    host: (env(process.env.NEXT_PUBLIC_PLAUSIBLE_HOST) || 'https://plausible.io').replace(/\/$/, ''),
  },
}

export type Lang = 'en' | 'hi'
export const LANGS: Lang[] = ['en', 'hi']

/** Content paths are stored without a locale ('/food'); this adds it. */
export const href = (lang: Lang, path: string) => (lang === 'hi' ? (path === '/' ? '/hi' : `/hi${path}`) : path)
export const abs = (lang: Lang, path: string) => site.url + (href(lang, path) === '/' ? '/' : href(lang, path))

export const waLink = (text: string) => (site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}` : '')
export const telLink = () => (site.phone ? `tel:+${site.phone}` : '')
