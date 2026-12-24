const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, 'aria-hidden': true, focusable: false } as const

export const Arrow = () => (
  <svg className="arrow" viewBox="0 0 20 20" {...s} strokeWidth={1.9}><path d="M2 18 17 3M6 2.5h11.5V14" /></svg>
)
/** Top bar badge. Named by the link around it. */
export const HeaderLogo = () => (
  <>
    <picture className="mark">
      <source media="(prefers-reduced-motion: reduce)" srcSet="/img/logo-mark-still.webp" />
      <img src="/img/logo-mark.webp" width="160" height="160" alt="" />
    </picture>
    <img className="badge" src="/img/logo-nav.webp" width="420" height="188" alt="" fetchPriority="high" />
  </>
)
export const WhatsApp = () => (
  <svg className="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1.8A10.1 10.1 0 0 0 3.3 17L1.9 22.2l5.3-1.4A10.1 10.1 0 1 0 12 1.8Zm0 18.4c-1.5 0-3-.4-4.3-1.2l-.3-.2-3.1.8.8-3-.2-.3A8.3 8.3 0 1 1 12 20.2Zm4.6-6.2c-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-1.5-.7-2.5-1.3-3.4-3-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.9.9-1.1 2.1-.3 3.6 1.6 2.9 3.3 4.3 6.1 5 1.2.3 2.2.1 2.9-.4.6-.5.9-1.2.8-1.5 0-.2-.2-.3-.6-.4Z" /></svg>
)
export const Phone = () => (
  <svg className="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 2.6 7.6 2c.5-.1 1 .2 1.2.7l1.4 3.4c.2.4.1.9-.3 1.2L8.2 8.8c1.3 2.9 3.6 5.2 6.5 6.6l1.5-1.8c.3-.4.8-.5 1.2-.3l3.5 1.5c.5.2.7.7.6 1.2l-.7 2.8c-.1.6-.6 1-1.2 1C10.9 19.8 4 12.9 4 3.8c0-.6.4-1.1 1-1.2Z" /></svg>
)
const soc: Record<string, React.ReactNode> = {
  Instagram: <g {...s}><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" /><circle cx="12" cy="12" r="4.4" /><circle cx="17.4" cy="6.6" r=".6" fill="currentColor" /></g>,
  YouTube: <path fill="currentColor" fillRule="evenodd" d="M4 4h16a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4Zm5.5 4v8l7-4-7-4Z" />,
  Spotify: <><circle cx="12" cy="12" r="12" fill="currentColor" /><path fill="none" stroke="#020101" strokeLinecap="round" strokeWidth="2" d="M5 8.6c4.8-1.4 10-1 14 1.3M5.8 12.5c4-1.1 8.2-.7 11.6 1.2M6.6 16.2c3.2-.8 6.5-.5 9.2 1" /></>,
  Bookmark: <path {...s} d="M5 2.5h14v19l-7-6-7 6v-19Z" />,
}
export const Social = ({ name }: { name: string }) => <svg viewBox="0 0 24 24" aria-hidden="true">{soc[name]}</svg>
