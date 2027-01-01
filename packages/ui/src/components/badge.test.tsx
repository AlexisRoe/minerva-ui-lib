import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { colors, contrastPairs, semantic } from '../lib/tokens.ts'
import { Badge, type BadgeVariant, type LabelColor } from './badge.tsx'

const labelColors: readonly LabelColor[] = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'gray']
const states = ['info', 'success', 'warning', 'error', 'suspicious'] as const
const square = (html: string): string | undefined => /<span[^>]*data-slot="badge-color"[^>]*>/.exec(html)?.[0]
const classes = (html: string): string => /class="([^"]*)"/.exec(html)?.[1] ?? ''

describe('a badge with a colour', () => {
  it.each(labelColors)('shows a square in %s before the word, hidden from screen readers', (color) => {
    const html = renderToStaticMarkup(<Badge color={color}>Urgent</Badge>)
    expect(html).toMatch(/^<span[^>]*><span[^>]*data-slot="badge-color"[^>]*><\/span>Urgent<\/span>$/)
    expect(square(html)).toContain('aria-hidden="true"')
    expect(square(html)).toContain(`bg-label-${color}`)
  })

  it('keeps the look of outline, so a filled badge stays a state', () => {
    const plain = renderToStaticMarkup(<Badge variant="outline">Urgent</Badge>)
    const html = renderToStaticMarkup(<Badge color="red">Urgent</Badge>)
    expect(classes(html)).toBe(classes(plain))
    expect(html).toContain('data-variant="outline"')
    expect(
      renderToStaticMarkup(
        <Badge variant="outline" color="red">
          Urgent
        </Badge>,
      ),
    ).toBe(html)
  })

  it('leaves no colour attribute in the page', () => {
    expect(renderToStaticMarkup(<Badge color="red">Urgent</Badge>)).not.toContain(' color=')
  })

  it('shows the square in another element too', () => {
    const html = renderToStaticMarkup(
      <Badge color="blue" render={<li />}>
        Finance
      </Badge>,
    )
    expect(html).toMatch(/^<li[^>]*><span[^>]*data-slot="badge-color"[^>]*><\/span>Finance<\/li>$/)
  })

  it.each(['pink', '', 'RED', 'constructor', '__proto__', 'red;background:url(//example.com)', '" onclick="x', null, 7, {}])(
    'shows a label without a square for the unknown colour %j',
    (color) => {
      const html = renderToStaticMarkup(<Badge color={color as LabelColor}>Urgent</Badge>)
      expect(html).toBe(renderToStaticMarkup(<Badge variant="outline">Urgent</Badge>))
    },
  )
})

describe('a badge without a colour', () => {
  it.each(['default', 'secondary', 'outline', ...states] satisfies BadgeVariant[])('has no square as %s', (variant) => {
    expect(renderToStaticMarkup(<Badge variant={variant}>Word</Badge>)).toMatch(
      new RegExp(`^<span data-slot="badge" data-variant="${variant}" class="[^"]*">Word</span>$`),
    )
  })

  it('is the default badge, also if the colour is undefined', () => {
    expect(renderToStaticMarkup(<Badge color={undefined}>3 new</Badge>)).toBe(renderToStaticMarkup(<Badge>3 new</Badge>))
    expect(renderToStaticMarkup(<Badge>3 new</Badge>)).toContain('data-variant="default"')
  })
})

describe('a badge that renders another element', () => {
  it('keeps the words of that element', () => {
    expect(renderToStaticMarkup(<Badge render={<li>Phishing</li>} />)).toMatch(/^<li[^>]*>Phishing<\/li>$/)
  })
})

describe('a colour beside a state', () => {
  it('does not compile, and shows the state alone at runtime', () => {
    const mixed = [
      // @ts-expect-error A state has its own colour.
      <Badge key="info" variant="info" color="red" />,
      // @ts-expect-error A state has its own colour.
      <Badge key="success" variant="success" color="red" />,
      // @ts-expect-error A state has its own colour.
      <Badge key="warning" variant="warning" color="red" />,
      // @ts-expect-error A state has its own colour.
      <Badge key="error" variant="error" color="red" />,
      // @ts-expect-error A state has its own colour.
      <Badge key="suspicious" variant="suspicious" color="red" />,
      // @ts-expect-error A filled badge has no square.
      <Badge key="default" variant="default" color="red" />,
      // @ts-expect-error A filled badge has no square.
      <Badge key="secondary" variant="secondary" color="red" />,
      // @ts-expect-error Only the seven.
      <Badge key="free" color="#ff0000" />,
    ]
    for (const badge of mixed) expect(square(renderToStaticMarkup(badge))).toBeUndefined()
  })
})

describe('the seven colours', () => {
  it('are tokens of their own, never the value of a state', () => {
    const hexOf = (name: string): string | undefined => colors.find((color) => color.name === name)?.value
    for (const ground of ['light', 'dark'] as const) {
      const taken = semantic.filter(({ name }) => (states as readonly string[]).includes(name)).map((token) => hexOf(token[ground]))
      const own = labelColors.map((color) => hexOf(semantic.find(({ name }) => name === `label-${color}`)?.[ground] ?? ''))
      expect(new Set([...taken, ...own]).size, ground).toBe(states.length + labelColors.length)
      expect(own).not.toContain(undefined)
    }
  })

  it('are checked at 3:1 against the ground and a card, in light and dark', () => {
    const checked = contrastPairs.filter(({ min }) => min === 3).map(({ fg, bg }) => `${fg} on ${bg}`)
    for (const color of labelColors) {
      for (const pair of [`label-${color} on paper`, `label-${color} on card`, `night-label-${color} on night`, `night-label-${color} on night-card`])
        expect(checked).toContain(pair)
    }
  })

  it('say that they are only for Badge, where apps read about tokens', () => {
    const own = semantic.filter(({ name }) => name.startsWith('label-'))
    expect(own.map(({ name }) => name)).toEqual(labelColors.map((color) => `label-${color}`))
    for (const { role } of own) expect(role).toContain('Only for Badge')
  })
})
