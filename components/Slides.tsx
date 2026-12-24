import type { Lang } from '../lib/site.ts'
import { home } from '../lib/home.ts'
import { Pic } from './Pic'

/** Homepage hero pictures, in order. The first is always painted underneath, so it is what loads first.
    To change one: replace assets/hero/<name>.jpg, run `node scripts/hero.mjs`, and update its text here.
    Timing in styles/hero.css assumes 6 slides. */
const SLIDES = [
  { name: 'hero', mobile: 'm-hero', en: ['Konkan coast, Maharashtra', ''], hi: ['कोंकण तट, महाराष्ट्र', ''] },
  { name: 's-taj', mobile: 'ms-taj', en: ['Taj Mahal, Agra', 'Painting of the Taj Mahal reflected in the river'], hi: ['ताज महल, आगरा', 'नदी में झलकते ताज महल का चित्र'] },
  { name: 's-pangong', mobile: 'ms-pangong', en: ['Pangong Tso, Ladakh', 'Copper-coloured hills reflected in Pangong lake'], hi: ['पैंगोंग झील, लद्दाख', 'पैंगोंग झील में झलकती ताँबई पहाड़ियाँ'] },
  { name: 's-varanasi', mobile: 'ms-varanasi', en: ['Varanasi, Uttar Pradesh', 'Wooden boats on the still Ganga at Varanasi'], hi: ['वाराणसी, उत्तर प्रदेश', 'वाराणसी में शांत गंगा पर लकड़ी की नावें'] },
  { name: 's-kangchenjunga', mobile: 'ms-kangchenjunga', en: ['Kangchenjunga from Darjeeling', 'Painting of snowy Kangchenjunga above a forested valley'], hi: ['दार्जिलिंग से कंचनजंगा', 'जंगल की घाटी के ऊपर बर्फ़ीले कंचनजंगा का चित्र'] },
  { name: 's-spiti', mobile: 'ms-spiti', en: ['Spiti Valley, Himachal Pradesh', 'Buddha statue facing the snow peaks of Spiti'], hi: ['स्पीति घाटी, हिमाचल प्रदेश', 'स्पीति की बर्फ़ीली चोटियों के सामने बुद्ध प्रतिमा'] },
] as const

/** CSS-only carousel (the site ships no JavaScript). */
export function Slides({ lang }: { lang: Lang }) {
  return (
    <div className="art slides">
      {SLIDES.map((s, i) => (
        <figure key={s.name}>
          <Pic name={s.name} mobile={s.mobile} alt={i ? s[lang][1] : home[lang].heroAlt} priority={i === 0} sizes="(max-width: 959px) 74vw, min(77vw, 1233px)" />
          <figcaption>{s[lang][0]}</figcaption>
        </figure>
      ))}
      <label className="pause"><input type="checkbox" aria-label={lang === 'hi' ? 'तस्वीरें रोकें' : 'Pause changing pictures'} /><i /></label>
    </div>
  )
}
