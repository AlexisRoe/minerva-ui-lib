/*
 * Punycode decoding (RFC 3492, section 6.2), so UntrustedUrl can check the letters behind an
 * `xn--` host label (ADR 0018). Browsers encode host names but have no API to decode them, and
 * this is too small to justify a dependency. Encoding is left to the URL parser.
 */

const BASE = 36
const T_MIN = 1
const T_MAX = 26
const SKEW = 38
const DAMP = 700
const INITIAL_BIAS = 72
const INITIAL_N = 128
const MAX_INT = 0x7fffffff
const MAX_CODE_POINT = 0x10ffff

function adapt(delta: number, numPoints: number, firstTime: boolean): number {
  let d = firstTime ? Math.floor(delta / DAMP) : Math.floor(delta / 2)
  d += Math.floor(d / numPoints)
  let k = 0
  while (d > ((BASE - T_MIN) * T_MAX) >> 1) {
    d = Math.floor(d / (BASE - T_MIN))
    k += BASE
  }
  return k + Math.floor(((BASE - T_MIN + 1) * d) / (d + SKEW))
}

function digitValue(code: number): number {
  if (code >= 0x30 && code <= 0x39) return code - 0x30 + 26
  if (code >= 0x41 && code <= 0x5a) return code - 0x41
  if (code >= 0x61 && code <= 0x7a) return code - 0x61
  return -1
}

/** Decodes a Punycode string, without the `xn--` prefix. Undefined if it is not valid Punycode. */
export function decodePunycode(input: string): string | undefined {
  const output: number[] = []
  const delimiter = input.lastIndexOf('-')
  for (let j = 0; j < Math.max(delimiter, 0); j++) {
    const code = input.charCodeAt(j)
    if (code >= 0x80) return undefined
    output.push(code)
  }

  let n = INITIAL_N
  let i = 0
  let bias = INITIAL_BIAS
  let index = delimiter >= 0 ? delimiter + 1 : 0
  while (index < input.length) {
    const oldI = i
    let w = 1
    for (let k = BASE; ; k += BASE) {
      if (index >= input.length) return undefined
      const digit = digitValue(input.charCodeAt(index++))
      if (digit < 0 || digit > Math.floor((MAX_INT - i) / w)) return undefined
      i += digit * w
      const t = k <= bias ? T_MIN : k >= bias + T_MAX ? T_MAX : k - bias
      if (digit < t) break
      if (w > Math.floor(MAX_INT / (BASE - t))) return undefined
      w *= BASE - t
    }
    const length = output.length + 1
    bias = adapt(i - oldI, length, oldI === 0)
    n += Math.floor(i / length)
    if (n > MAX_CODE_POINT) return undefined
    i %= length
    output.splice(i, 0, n)
    i++
  }
  return String.fromCodePoint(...output)
}
