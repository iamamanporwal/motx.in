// Bakes the homepage slides (assets/hero -> assets/art/s-*.png, with the torn-brush edge) and
// their web sizes, and cuts the header/footer logos from "text logo.png" and "gif logo.gif".
// Safe to re-run; only touches its own files and its own entries in lib/images.json.
import sharp from 'sharp'
import { readFile, writeFile } from 'node:fs/promises'

const OUT = 'public/img', BG = '#020101'
// y: which part of a tall picture to keep (0 top, 1 bottom); x likewise for the narrower phone crop
// right: move the picture right by this share of the width, when its subject would sit under the torn edge
const SLIDES = { taj: { y: .5, x: .5 }, pangong: { y: .5, x: .6, photo: 1 }, varanasi: { y: .6, x: .1, photo: 1 }, kangchenjunga: { y: .35, x: .4 }, spiti: { y: .75, x: 0, photo: 1, right: .11 } }
const made = {}

async function bake(name, { x, y, photo, right = 0 }, prefix, W, H) {
  const src = `assets/hero/${name}.jpg`, m = await sharp(src).metadata()
  const s = Math.max(W / m.width, H / m.height), w = Math.ceil(m.width * s), h = Math.ceil(m.height * s)
  let img = sharp(src).resize(w, h).extract({ left: Math.round((w - W) * x), top: Math.round((h - H) * y), width: W, height: H })
  if (photo) img = img.modulate({ saturation: 1.18 }).linear(1.06, -6)
  if (right) {
    const by = Math.round(W * right)
    img = sharp(await img.extend({ left: by, extendWith: 'mirror' }).png().toBuffer()).extract({ left: 0, top: 0, width: W, height: H })
  }
  const edge = await sharp('assets/art/edge.png').resize({ height: H }).toBuffer({ resolveWithObject: true })
  const shift = Math.round(H * .09), ew = edge.info.width - shift
  const tear = await sharp(edge.data).extract({ left: shift, top: 0, width: ew, height: H }).toBuffer()
  const mask = await sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: tear, left: 0, top: 0 }, { input: { create: { width: W - ew + 2, height: H, channels: 4, background: '#fff' } }, left: ew - 2, top: 0 }]).png().toBuffer()
  const cut = await sharp(await img.png().toBuffer()).ensureAlpha().composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer()
  const key = `${prefix}${name}`, png = await sharp(cut).flatten({ background: BG }).png().toBuffer()
  await writeFile(`assets/art/${key}.png`, png)
  const widths = [480, 800, W]
  made[key] = { w: W, h: H, widths }
  await Promise.all(widths.flatMap((v) => [
    sharp(png).resize(v).avif({ quality: v > 800 ? 50 : 54, effort: 6 }).toFile(`${OUT}/${key}-${v}.avif`),
    sharp(png).resize(v).webp({ quality: 72, effort: 6 }).toFile(`${OUT}/${key}-${v}.webp`)]))
}
await Promise.all(Object.entries(SLIDES).flatMap(([n, o]) => [bake(n, o, 's-', 1262, 694), bake(n, o, 'ms-', 1043, 699)]))

// Logos: near-black background becomes transparent
const clear = (d) => { for (let i = 0; i < d.length; i += 4) { const v = Math.max(d[i], d[i + 1], d[i + 2]); d[i + 3] = v < 26 ? 0 : v > 58 ? 255 : Math.round((v - 26) * 8) } return d }
{
  const { data, info } = await sharp('text logo.png').ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  clear(data)
  const raw = { width: info.width, height: info.height, channels: 4 }, box = { left: 140, top: 20, width: 1880, height: 665 }
  await sharp(data, { raw }).extract(box).resize(640).webp({ quality: 84 }).toFile(`${OUT}/logo-full.webp`)
  // Header version: the tagline is unreadable that small, so leave only the wordmark
  for (let y = 558; y < info.height; y++) for (let x = 372; x < 1783; x++) data[(y * info.width + x) * 4 + 3] = 0
  await sharp(data, { raw }).extract(box).resize(480).webp({ quality: 84 }).toFile(`${OUT}/logo-word.webp`)
}
{
  const meta = await sharp('gif logo.gif', { animated: true }).metadata()
  const { data, info } = await sharp('gif logo.gif', { animated: true }).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const S = info.width, clean = clear(data)
  // tight, shared crop of every frame
  let a = S, b = 0, t = S, u = 0
  for (let i = 3, p = 0; i < clean.length; i += 4, p++) if (clean[i] > 200) { const x = p % S, y = Math.floor(p / S) % S; a = Math.min(a, x); b = Math.max(b, x); t = Math.min(t, y); u = Math.max(u, y) }
  const side = Math.min(S, Math.max(b - a, u - t) + 8), L = Math.max(0, Math.min(S - side, Math.round((a + b - side) / 2))), T = Math.max(0, Math.min(S - side, Math.round((t + u - side) / 2)))
  const frames = []
  for (let f = 0; f < meta.pages; f++) frames.push(await sharp(clean.subarray(f * S * S * 4, (f + 1) * S * S * 4), { raw: { width: S, height: S, channels: 4 } }).extract({ left: L, top: T, width: side, height: side }).resize(160).png().toBuffer())
  await sharp(frames, { join: { animated: true } }).webp({ quality: 70, effort: 5, delay: meta.delay, loop: 0 }).toFile(`${OUT}/logo-mark.webp`)
  await sharp(frames[0]).webp({ quality: 80 }).toFile(`${OUT}/logo-mark-still.webp`)
}
const all = { ...JSON.parse(await readFile('lib/images.json', 'utf8')), ...made }
await writeFile('lib/images.json', JSON.stringify(Object.fromEntries(Object.entries(all).sort()), null, 1) + '\n')
console.log('done')

// Top bar badge: drop the near-invisible specks around it, then trim to the artwork
{
  const { data, info } = await sharp('nav logo.png').ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  for (let i = 3; i < data.length; i += 4) data[i] = data[i] < 40 ? 0 : data[i] > 215 ? 255 : data[i]
  const trimmed = await sharp(await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer()).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 }).png().toBuffer()
  const out = await sharp(trimmed).resize(420).webp({ quality: 88 }).toFile(`${OUT}/logo-nav.webp`)
  console.log('nav logo', out.width, out.height, out.size)
}
