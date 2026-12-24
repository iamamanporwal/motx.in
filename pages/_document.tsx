import { Head, Html, Main, NextScript, type DocumentProps } from 'next/document'
import { site } from '../lib/site.ts'

// ~0.5 KB, cookie-free: one page view, plus one event per ticket tapped. No library, no identifiers.
const { domain, host } = site.plausible
const track = `(function(){var u=${JSON.stringify(`${host}/api/event`)},d=${JSON.stringify(domain)};function s(n,p){var b=JSON.stringify({name:n,url:location.href,domain:d,referrer:document.referrer||null,props:p});navigator.sendBeacon?navigator.sendBeacon(u,new Blob([b],{type:'text/plain'})):fetch(u,{method:'POST',body:b,keepalive:true})}if(document.visibilityState==='prerender')document.addEventListener('visibilitychange',function(){s('pageview')},{once:true});else s('pageview');document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-cta]');a&&s(a.dataset.cta,{where:a.dataset.where,page:location.pathname})})})()`

// Travelpayouts Drive (affiliate travel deals), project 624256. Their snippet, unchanged, so their checker recognises it.
// Live build only: not loaded by `npm run dev`, so local edits are not reported as visits.
const drive = `(function () {
      var script = document.createElement("script");
      script.async = 1;
      script.setAttribute("data-cmp-ab","2");
      script.src = 'https://emrldco.com/NjI0MjU2.js?t=624256';
      document.head.appendChild(script);
  })();`
const driveAttrs = { nowprocket: '', 'data-noptimize': '1', 'data-cfasync': 'false', 'data-wpfc-render': 'false', 'seraph-accel-crit': '1', 'data-no-defer': '1', 'data-cmp-ab': '2' }

const font = (f: string) => <link rel="preload" as="font" type="font/woff2" crossOrigin="anonymous" href={`/fonts/${f}.woff2`} />

export default function Document({ __NEXT_DATA__ }: DocumentProps) {
  const hi = __NEXT_DATA__.page.startsWith('/hi')
  return (
    <Html lang={hi ? 'hi' : 'en'}>
      <Head>
        <meta name="theme-color" content="#020101" />
        <meta name="color-scheme" content="dark" />
        <meta name="format-detection" content="telephone=no" />
        <link rel="icon" href="/favicon.png" type="image/png" sizes="48x48" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        {font(hi ? 'deva-bold' : 'display')}
        {font(hi ? 'deva' : 'display-italic')}
        {!hi && font('text')}
        {process.env.NODE_ENV === 'production' && <script {...driveAttrs} dangerouslySetInnerHTML={{ __html: drive }} />}
      </Head>
      <body>
        <Main />
        <NextScript />
        {domain && <script dangerouslySetInnerHTML={{ __html: track }} />}
      </body>
    </Html>
  )
}
