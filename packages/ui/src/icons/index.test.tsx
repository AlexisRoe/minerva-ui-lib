import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { BoldIcon, CodeIcon, HeadingIcon, ItalicIcon, ListIcon, ListOrderedIcon } from './index.tsx'

describe.each([
  ['BoldIcon', BoldIcon, 'lucide-bold'],
  ['CodeIcon', CodeIcon, 'lucide-code'],
  ['HeadingIcon', HeadingIcon, 'lucide-heading'],
  ['ItalicIcon', ItalicIcon, 'lucide-italic'],
  ['ListIcon', ListIcon, 'lucide-list'],
  ['ListOrderedIcon', ListOrderedIcon, 'lucide-list-ordered'],
])('%s', (_name, FormatIcon, drawing) => {
  it('shows its own drawing', () => {
    const classes = /class="([^"]*)"/.exec(renderToStaticMarkup(<FormatIcon />))?.[1]?.split(' ')
    expect(classes).toContain(drawing)
  })

  it('is hidden from screen readers without a label', () => {
    const svg = renderToStaticMarkup(<FormatIcon />)
    expect(svg).toContain('aria-hidden="true"')
    expect(svg).not.toContain('role=')
    expect(svg).not.toContain('aria-label')
  })

  it('has the name of its label', () => {
    const svg = renderToStaticMarkup(<FormatIcon label="Format" />)
    expect(svg).toContain('role="img"')
    expect(svg).toContain('aria-label="Format"')
    expect(svg).not.toContain('aria-hidden')
  })

  it('has a 2px stroke at 16 and at 20 pixels, and takes no other size', () => {
    // The drawing is 24 units wide.
    for (const size of [16, 20] as const) {
      const svg = renderToStaticMarkup(<FormatIcon size={size} />)
      expect(svg).toContain(`width="${size}" height="${size}"`)
      expect((Number(/stroke-width="([\d.]+)"/.exec(svg)?.[1]) * size) / 24).toBeCloseTo(2)
    }
    // @ts-expect-error Only 16 and 20.
    renderToStaticMarkup(<FormatIcon size={24} />)
  })
})
