import manifest from '../lib/images.json'

type Entry = { w: number; h: number; widths: number[] }
const local = manifest as Record<string, Entry>
const isRemote = (s: string) => s.startsWith('https://')
const MOBILE = '(max-width: 959px)'

const set = (name: string, ext: string) => local[name].widths.map((w) => `/img/${name}-${w}.${ext} ${w}w`).join(', ')
/** Sanity charges for bandwidth: never ask for more than 1600px, and compress the large sizes harder (dense screens hide it). */
const remote = (src: string, w: number) => `${src}?auto=format&fit=max&q=${w > 800 ? 60 : 70}&w=${w}`

/** Absolute-able URL of the 1200x630 share card. */
export const ogImage = (image: string) => (isRemote(image) ? `${image}?w=1200&h=630&fit=crop&fm=jpg&q=78` : `/img/${local[image] ? `${image}-og` : 'logo-og'}.jpg`)

export function Pic({ name, mobile, alt, sizes, priority, className }: {
  name: string; mobile?: string; alt: string; sizes: string; priority?: boolean; className?: string
}) {
  const load = priority ? ({ fetchPriority: 'high' } as const) : ({ loading: 'lazy', decoding: 'async' } as const)
  if (isRemote(name)) {
    // Sanity asset URLs carry their dimensions: ...-1600x900.jpg
    const [, w, h] = /-(\d+)x(\d+)\.\w+$/.exec(name) ?? [, '1600', '900']
    const full = Math.min(Number(w), 1600)
    const widths = [...[480, 800, 1280].filter((x) => x < full), full]
    return (
      <picture className={className}>
        <img src={remote(name, Math.min(800, full))} srcSet={widths.map((x) => `${remote(name, x)} ${x}w`).join(', ')} sizes={sizes} width={Number(w)} height={Number(h)} alt={alt} {...load} />
      </picture>
    )
  }
  const key = local[name] ? name : 'hero'
  const e = local[key]
  return (
    <picture className={className}>
      {mobile && <source media={MOBILE} type="image/avif" srcSet={set(mobile, 'avif')} sizes={sizes} width={local[mobile].w} height={local[mobile].h} />}
      {mobile && <source media={MOBILE} type="image/webp" srcSet={set(mobile, 'webp')} sizes={sizes} width={local[mobile].w} height={local[mobile].h} />}
      <source type="image/avif" srcSet={set(key, 'avif')} sizes={sizes} />
      <img src={`/img/${key}-${e.widths.at(-1)}.webp`} srcSet={set(key, 'webp')} sizes={sizes} width={e.w} height={e.h} alt={alt} {...load} />
    </picture>
  )
}
