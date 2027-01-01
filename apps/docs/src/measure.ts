import { expect } from 'storybook/test'

/*
 * A component's measurements are written down once, in its story (ADR 0033). A story lists the values
 * the design asks for, and this compares them with what the browser computed.
 */

/** Colours in one notation: `rgb(0, 0, 0)`, `#000000` and `color(srgb …)` compare equal. */
function pixels(color: string): string {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('No canvas to read colours with.')
  context.fillStyle = color
  context.fillRect(0, 0, 1, 1)
  return [...context.getImageData(0, 0, 1, 1).data].join(',')
}

const COLOR = /#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/gi

/** A shadow as its layers, each with its colour and its lengths, without the empty ones Tailwind adds. */
function layers(shadow: string): string[] {
  return shadow
    .split(/,(?![^(]*\))/)
    .map((layer) => {
      const color = pixels(layer.match(COLOR)?.[0] ?? 'transparent')
      const lengths = (layer.replace(COLOR, '').match(/-?[\d.]+(?=px|\b)/g) ?? []).map(Number)
      return { color, lengths, inset: layer.includes('inset') }
    })
    .filter(({ lengths }) => lengths.some((length) => length !== 0))
    .map(({ color, lengths, inset }) => `${lengths.join(' ')} ${color}${inset ? ' inset' : ''}`)
}

export interface Measures {
  /** Top, right, bottom, left as in CSS: '24px' or '28px 8px'. */
  padding?: string
  radius?: string
  gap?: string
  fill?: string
  ink?: string
  shadow?: string
  /** 'size / weight / line height', and the letter spacing: '14px / 600 / 18.2px / normal'. */
  type?: string
  family?: string
}

export async function expectMeasures(element: Element | null, wanted: Measures): Promise<void> {
  if (!element) throw new Error('There is no element to measure.')
  const style = getComputedStyle(element)
  if (wanted.padding) await expect(style.padding).toBe(wanted.padding)
  if (wanted.radius) await expect(style.borderTopLeftRadius).toBe(wanted.radius)
  if (wanted.gap) await expect(style.rowGap).toBe(wanted.gap)
  if (wanted.fill) await expect(pixels(style.backgroundColor)).toBe(pixels(wanted.fill))
  if (wanted.ink) await expect(pixels(style.color)).toBe(pixels(wanted.ink))
  if (wanted.shadow) await expect(layers(style.boxShadow)).toEqual(layers(wanted.shadow))
  if (wanted.family) await expect(style.fontFamily).toContain(wanted.family)
  if (wanted.type) {
    const [size, weight, lineHeight, spacing] = wanted.type.split(' / ')
    await expect(style.fontSize).toBe(size)
    await expect(style.fontWeight).toBe(weight)
    await expect(Number.parseFloat(style.lineHeight)).toBeCloseTo(Number.parseFloat(lineHeight ?? ''), 1)
    await expect(style.letterSpacing).toBe(spacing)
  }
}

/** The part of a component with this `data-slot`. */
export const slot = (root: Element, name: string): Element | null => root.querySelector(`[data-slot="${name}"]`)

/**
 * The arrow keys along a line: from right to left, the next thing is at the left. Every keyboard test runs in
 * both directions with the same steps.
 */
export function arrows({ direction }: { direction?: unknown }): { next: string; previous: string } {
  return direction === 'rtl' ? { next: '{ArrowLeft}', previous: '{ArrowRight}' } : { next: '{ArrowRight}', previous: '{ArrowLeft}' }
}
