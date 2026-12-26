import { createI18n } from 'minerva-ui-lib/i18n'
import type { ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { onTestFinished } from 'vitest'

export const testI18n = (language = 'en') => createI18n({ languages: [language], fallback: language, language })

/** Renders into the page, and removes it when the test ends. */
export function render(node: ReactNode): { unmount: () => void } {
  const container = document.createElement('div')
  document.body.append(container)
  // React reports errors a boundary caught with console.error. Tests check the boundary instead.
  const root = createRoot(container, { onCaughtError: () => undefined })
  root.render(node)
  let mounted = true
  const unmount = (): void => {
    if (!mounted) return
    mounted = false
    root.unmount()
    container.remove()
  }
  onTestFinished(unmount)
  return { unmount }
}
