// Turns the artwork masters in assets/art into AVIF + WebP at two or three widths,
// and writes lib/images.json (sizes + widths) for <Pic>. Run after changing any master.
import sharp from 'sharp'
import { readdir, mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const SRC = 'assets/art', OUT = 'public/img'
const ALPHA = new Set(['swoosh', 'edge'])
await mkdir(OUT, { recursive: true })
const names = (await readdir(SRC)).filter((f) => f.endsWith('.png')).map((f) => path.parse(f).name)
const manifest = {}

await Promise.all(names.map(async (name) => {
  const file = `${SRC}/${name}.png`
  const { width: w, height: h } = await sharp(file).metadata()
  if (ALPHA.has(name)) {
    await sharp(file).webp({ quality: 60, alphaQuality: 60, effort: 6 }).toFile(`${OUT}/${name}.webp`)
    return
  }
  const widths = [...new Set([480, 800, w].filter((x) => x <= w))]
  manifest[name] = { w, h, widths }
  await Promise.all(widths.flatMap((x) => [
    sharp(file).resize(x).avif({ quality: x > 800 ? 50 : 54, effort: 6 }).toFile(`${OUT}/${name}-${x}.avif`),
    sharp(file).resize(x).webp({ quality: 72, effort: 6 }).toFile(`${OUT}/${name}-${x}.webp`),
  ]))
  // 1200x630 social card (JPEG: every crawler reads it)
  await sharp(file).resize(1200, 630, { fit: 'cover', position: 'right' }).jpeg({ quality: 78, mozjpeg: true }).toFile(`${OUT}/${name}-og.jpg`)
}))

await sharp('text logo.png').resize(1200, 630, { fit: 'contain', background: '#020101' }).jpeg({ quality: 80, mozjpeg: true }).toFile(`${OUT}/logo-og.jpg`)
await sharp('text logo.png').resize(900).webp({ quality: 80 }).toFile(`${OUT}/logo.webp`)
const fish = sharp('gif logo.gif', { page: 0 }).flatten({ background: '#020101' })
await Promise.all([
  fish.clone().resize(512).png({ palette: true }).toFile('public/icon-512.png'),
  fish.clone().resize(180).png({ palette: true }).toFile('public/apple-touch-icon.png'),
  fish.clone().resize(48).png({ palette: true }).toFile('public/favicon.png'),
  sharp('gif logo.gif', { animated: true }).resize(240).webp({ quality: 60, effort: 6 }).toFile(`${OUT}/mark.webp`),
])
await writeFile('lib/images.json', JSON.stringify(Object.fromEntries(Object.entries(manifest).sort()), null, 1) + '\n')
console.log(`${names.length} masters done`)
