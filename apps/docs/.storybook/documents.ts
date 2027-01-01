import { readFileSync } from 'node:fs'
import { withoutHeader } from '../../../scripts/lib/front-matter.ts'

/** The part of a Vite plugin that is used here. */
interface DocumentPlugin {
  name: string
  enforce: 'pre'
  load(this: { addWatchFile?(file: string): void } | undefined, id: string): { code: string; moduleType: 'js' } | undefined
}

/**
 * Loads the documents that the pages import with `?raw`, without their header (ADR 0062). Every page
 * goes through here, so a new one needs nothing of its own.
 */
export function documents(): DocumentPlugin {
  return {
    name: 'minerva-documents',
    enforce: 'pre',
    load(id) {
      if (!id.endsWith('.md?raw')) return undefined
      const file = id.slice(0, -'?raw'.length)
      this?.addWatchFile?.(file)
      return { code: `export default ${JSON.stringify(withoutHeader(readFileSync(file, 'utf8')))}`, moduleType: 'js' }
    },
  }
}
