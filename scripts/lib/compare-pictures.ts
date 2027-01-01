/*
 * Compares two PNGs pixel by pixel, on a canvas in Chromium. Playwright brings Chromium already, so
 * this needs no package that reads pictures.
 */
import type { Page } from 'playwright'

interface Size {
  readonly width: number
  readonly height: number
}

export type Difference =
  | { readonly same: true }
  | { readonly same: false; readonly kind: 'size'; readonly before: Size; readonly after: Size }
  | {
      readonly same: false
      readonly kind: 'pixels'
      /** How many pixels differ, of how many. */
      readonly pixels: number
      readonly total: number
      /** The largest difference of one colour channel, from 1 to 255. */
      readonly strongest: number
      /** The first and the last pixel that differ, in each direction. */
      readonly area: { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number }
      /** The new picture, pale, with every changed pixel in red. */
      readonly picture: Buffer
    }

const base64 = (picture: Buffer): string => `data:image/png;base64,${picture.toString('base64')}`

/** Any difference counts, however small. `page` is only borrowed for its canvas: what it shows doesn't matter. */
export async function comparePictures(page: Page, before: Buffer, after: Buffer): Promise<Difference> {
  const result = await page.evaluate(
    async (addresses) => {
      const read = async (address: string) => {
        const image = new Image()
        image.src = address
        await image.decode()
        const canvas = document.createElement('canvas')
        canvas.width = image.naturalWidth
        canvas.height = image.naturalHeight
        const context = canvas.getContext('2d', { willReadFrequently: true })
        if (context === null) throw new Error('This browser has no canvas.')
        context.drawImage(image, 0, 0)
        return { canvas, context, data: context.getImageData(0, 0, canvas.width, canvas.height) }
      }
      const [old, now] = [await read(addresses.before), await read(addresses.after)]
      const { width, height } = now.canvas
      if (old.canvas.width !== width || old.canvas.height !== height)
        return { kind: 'size' as const, before: { width: old.canvas.width, height: old.canvas.height }, after: { width, height } }

      const marked = now.context.createImageData(width, height)
      const area = { left: width, top: height, right: 0, bottom: 0 }
      let pixels = 0
      let strongest = 0
      for (let at = 0; at < now.data.data.length; at += 4) {
        let most = 0
        for (let channel = at; channel < at + 4; channel++) most = Math.max(most, Math.abs((old.data.data[channel] ?? 0) - (now.data.data[channel] ?? 0)))
        if (most === 0) {
          const grey = ((now.data.data[at] ?? 0) + (now.data.data[at + 1] ?? 0) + (now.data.data[at + 2] ?? 0)) / 3
          marked.data.fill(190 + grey / 4, at, at + 3)
        } else {
          const [x, y] = [(at / 4) % width, Math.floor(at / 4 / width)]
          Object.assign(area, { left: Math.min(area.left, x), top: Math.min(area.top, y), right: Math.max(area.right, x), bottom: Math.max(area.bottom, y) })
          pixels++
          strongest = Math.max(strongest, most)
          marked.data.set([220, 0, 0], at)
        }
        marked.data[at + 3] = 255
      }
      now.context.putImageData(marked, 0, 0)
      return { kind: 'pixels' as const, pixels, total: width * height, strongest, area, picture: pixels === 0 ? '' : now.canvas.toDataURL('image/png') }
    },
    { before: base64(before), after: base64(after) },
  )
  if (result.kind === 'size') return { same: false, ...result }
  if (result.pixels === 0) return { same: true }
  return { same: false, ...result, picture: Buffer.from(result.picture.slice(result.picture.indexOf(',') + 1), 'base64') }
}

/** One sentence: how much differs, and where. */
export function describeDifference(difference: Exclude<Difference, { same: true }>): string {
  if (difference.kind === 'size') {
    const { before, after } = difference
    return `It was ${before.width} by ${before.height} pixels, and is now ${after.width} by ${after.height}.`
  }
  const { pixels, total, strongest, area } = difference
  const number = (value: number): string => value.toLocaleString('en-US')
  const share = (pixels / total) * 100
  const percent = share < 0.001 ? 'under 0.001%' : `${share.toFixed(3)}%`
  return `${number(pixels)} of ${number(total)} pixels differ (${percent}), by at most ${strongest} of 255, between ${area.left},${area.top} and ${area.right},${area.bottom}.`
}
