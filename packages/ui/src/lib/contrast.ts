/*
 * WCAG 2.2 contrast for the token pairs (spec sections 5.2 and 12). No dependencies, so the
 * contrast script, the unit tests and Storybook's Foundations pages share one implementation.
 */
import { type ContrastPair, colors, gradients, shadows, translucentBase } from './tokens.ts'

/** A colour in numbers. */
export interface Rgba {
  /** Red, 0 to 255. */
  readonly r: number
  /** Green, 0 to 255. */
  readonly g: number
  /** Blue, 0 to 255. */
  readonly b: number
  /** How opaque it is, 0 to 1. */
  readonly a: number
}

/**
 * Reads a colour. Throws on any form the tokens do not use.
 * @param value - `#RRGGBB`, `rgb(r, g, b)` or `rgba(r, g, b, a)`
 */
export function parseColor(value: string): Rgba {
  const hex = /^#([0-9a-f]{6})$/i.exec(value.trim())
  if (hex?.[1]) {
    const n = Number.parseInt(hex[1], 16)
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: 1 }
  }
  const fn = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/i.exec(value.trim())
  if (fn) {
    return { r: Number(fn[1]), g: Number(fn[2]), b: Number(fn[3]), a: fn[4] === undefined ? 1 : Number(fn[4]) }
  }
  throw new Error(`Cannot parse colour "${value}"`)
}

/**
 * The colour people see when a translucent colour lies on an opaque one.
 * @param top - the translucent colour
 * @param base - the opaque colour below
 */
export function composite(top: Rgba, base: Rgba): Rgba {
  const mix = (t: number, b: number): number => Math.round(t * top.a + b * (1 - top.a))
  return { r: mix(top.r, base.r), g: mix(top.g, base.g), b: mix(top.b, base.b), a: 1 }
}

/**
 * A colour as `#RRGGBB`, without its transparency.
 * @param color - an opaque colour
 */
export function toHex(color: Rgba): string {
  const part = (n: number): string => n.toString(16).padStart(2, '0').toUpperCase()
  return `#${part(color.r)}${part(color.g)}${part(color.b)}`
}

/**
 * How bright a colour looks, 0 to 1, as WCAG defines it.
 * @param color - an opaque colour
 */
function luminance(color: Rgba): number {
  const channel = (n: number): number => {
    const s = n / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(color.r) + 0.7152 * channel(color.g) + 0.0722 * channel(color.b)
}

/**
 * The exact WCAG ratio of two opaque colours. Compare this with a minimum, never a rounded one.
 * @param a - one colour
 * @param b - the other one; the order does not matter
 */
export function contrastRatio(a: Rgba, b: Rgba): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

/**
 * A ratio with two decimals, for showing it.
 * @param ratio - from `contrastRatio`
 */
export function roundRatio(ratio: number): number {
  return Math.round(ratio * 100) / 100
}

/**
 * The value of a colour token.
 * @param name - the name of the token, such as `ink`
 */
function colorValue(name: string): string {
  const token = colors.find((c) => c.name === name)
  if (!token) throw new Error(`Unknown colour token "${name}"`)
  return token.value
}

/**
 * The colour of a focus ring where it meets the ground.
 * @param shadowName - the shadow token of the ring
 */
function outerRing(shadowName: string): string {
  const shadow = shadows.find((s) => s.name === shadowName)
  if (!shadow) throw new Error(`Unknown shadow token "${shadowName}"`)
  const rings = shadow.value.split(/,(?![^(]*\))/).map((part) => {
    const match = /^\s*(rgba?\([^)]*\)|#[0-9a-f]{6})\s+0px\s+0px\s+0px\s+([\d.]+)px\s*$/i.exec(part)
    if (!match?.[1] || !match[2]) throw new Error(`"${shadowName}" is not a ring stack`)
    return { color: match[1], spread: Number(match[2]) }
  })
  return rings.sort((a, b) => b.spread - a.spread)[0]?.color ?? ''
}

/**
 * Opaque colours a background stands for: one, or every stop of a gradient.
 * @param ref - a colour token, or `gradient:` with the name of a gradient
 */
export function resolveBackground(ref: string): Rgba[] {
  if (ref.startsWith('gradient:')) {
    const gradient = gradients.find((g) => `gradient:${g.name}` === ref)
    if (!gradient) throw new Error(`Unknown gradient "${ref}"`)
    return gradient.stops.flatMap(resolveBackground)
  }
  const color = parseColor(colorValue(ref))
  if (color.a === 1) return [color]
  const base = translucentBase[ref]
  if (!base) throw new Error(`Translucent background "${ref}" needs an entry in translucentBase`)
  return resolveBackground(base).map((b) => composite(color, b))
}

/**
 * The colour a foreground stands for. It may be translucent.
 * @param ref - a colour token, or `shadow:` with the name of a focus ring
 */
export function resolveForeground(ref: string): Rgba {
  return parseColor(ref.startsWith('shadow:') ? outerRing(ref.slice('shadow:'.length)) : colorValue(ref))
}

/** How readable one pair is. */
export interface PairResult {
  /** The pair that was measured. */
  readonly pair: ContrastPair
  /** Opaque hex of the foreground as seen on this background. */
  readonly foreground: string
  /** Opaque hex of the background. */
  readonly background: string
  /** Rounded to two decimals. */
  readonly ratio: number
  /** Whether it reaches the minimum of the pair. */
  readonly passes: boolean
}

/**
 * Measures a pair. One result per background colour: a gradient gives one per stop.
 * @param pair - the pair to measure
 */
export function measurePair(pair: ContrastPair): PairResult[] {
  const fg = resolveForeground(pair.fg)
  return resolveBackground(pair.bg).map((bg) => {
    const seen = fg.a === 1 ? fg : composite(fg, bg)
    const exact = contrastRatio(seen, bg)
    return { pair, foreground: toHex(seen), background: toHex(bg), ratio: roundRatio(exact), passes: exact >= pair.min }
  })
}
