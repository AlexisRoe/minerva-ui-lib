/*
 * Spec 5.2, rule 2. The a11y addon's color-contrast rule is off because this check replaces it:
 * after each story, axe's color-contrast runs here, and any failing pair that is not in
 * contrast-exceptions.json throws. scripts/check-contrast.ts covers what axe cannot
 * judge, such as focus rings and the edges of controls.
 */
import axe from 'axe-core'
import exceptionsFile from '../../../packages/ui/contrast-exceptions.json' with { type: 'json' }

const key = (fg: string, bg: string): string => `${fg.toUpperCase()} on ${bg.toUpperCase()}`
// The list may be empty, so its type is written here.
const exceptions: readonly { foreground: string; background: string }[] = exceptionsFile.exceptions
const allowed = new Set(exceptions.map((e) => key(e.foreground, e.background)))

interface ContrastData {
  fgColor?: string
  bgColor?: string
  contrastRatio?: number
}

/* axe refuses to start while another run is going, so runs wait for each other. */
let queue: Promise<unknown> = Promise.resolve()

export async function assertContrast(root: Element): Promise<void> {
  const run = queue.then(() => axe.run(root, { runOnly: { type: 'rule', values: ['color-contrast'] }, resultTypes: ['violations'] }))
  queue = run.catch(() => undefined)
  const results = await run
  const unlisted = results.violations
    .flatMap((violation) => violation.nodes)
    .map((node) => ({ node, data: (node.any[0]?.data ?? {}) as ContrastData }))
    .filter(({ data }) => !(data.fgColor && data.bgColor && allowed.has(key(data.fgColor, data.bgColor))))
  if (unlisted.length > 0) {
    const lines = unlisted.map(({ node, data }) => `${data.fgColor} on ${data.bgColor} (${data.contrastRatio}): ${node.target.join(' ')}`)
    throw new Error(`Colour contrast below WCAG AA and not in contrast-exceptions.json:\n${lines.join('\n')}`)
  }
}
