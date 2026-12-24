import type { Block, Span } from './types.ts'

/** Tiny markdown (paragraphs, "- " and "1. " lists, **bold**, [text](href)) -> Portable Text. */
export function toBlocks(md: string): Block[] {
  let n = 0
  const key = () => `k${n++}`
  const inline = (s: string, outer: string[] = [], markDefs: NonNullable<Block['markDefs']> = []): Pick<Block, 'children' | 'markDefs'> => {
    const children: Span[] = []
    for (const part of s.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/)) {
      if (!part) continue
      const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part)
      if (link) {
        const k = key()
        markDefs.push({ _key: k, _type: 'link', href: link[2] })
        children.push({ _type: 'span', _key: key(), text: link[1], marks: [...outer, k] })
      } else if (part.startsWith('**')) children.push(...inline(part.slice(2, -2), ['strong'], markDefs).children)
      else children.push({ _type: 'span', _key: key(), text: part, marks: outer })
    }
    return { children, markDefs }
  }
  return md.trim().split(/\n\s*\n/).flatMap((para) => {
    const lines = para.split('\n').map((l) => l.trim())
    const list = lines[0].startsWith('- ') ? 'bullet' : /^\d+\. /.test(lines[0]) ? 'number' : null
    if (list) {
      return lines.map((l): Block => ({ _type: 'block', _key: key(), style: 'normal', listItem: list, level: 1, ...inline(l.replace(/^(- |\d+\. )/, '')) }))
    }
    return [{ _type: 'block', _key: key(), style: 'normal', ...inline(lines.join(' ')) } as Block]
  })
}

export const plain = (blocks: Block[]) => blocks.map((b) => b.children.map((c) => c.text).join('')).join(' ')
