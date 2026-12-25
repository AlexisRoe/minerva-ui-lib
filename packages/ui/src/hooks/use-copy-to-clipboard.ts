/* Adapted from useCopyToClipboard in uidotdev/usehooks (MIT, Copyright (c) 2023 ui.dev), by way of e-ink-ui-lib 1.7.0. */
import { useCallback, useRef, useState } from 'react'

/** How a try to copy ended. */
export type CopyResult = 'copied' | 'failed'

/** The way without the Clipboard API, which browsers offer only over HTTPS and on localhost. */
function copyWithSelection(text: string): CopyResult {
  const focused = document.activeElement
  const area = document.createElement('textarea')
  area.value = text
  // Set from code, which a strict Content-Security-Policy allows. Fixed, so that the page doesn't scroll to it.
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.append(area)
  try {
    area.select()
    return document.execCommand('copy') ? 'copied' : 'failed'
  } catch {
    return 'failed'
  } finally {
    area.remove()
    if (focused instanceof HTMLElement) focused.focus({ preventScroll: true })
  }
}

async function copyText(text: string): Promise<CopyResult> {
  const clipboard: Clipboard | undefined = navigator.clipboard
  if (!clipboard) return copyWithSelection(text)
  try {
    await clipboard.writeText(text)
    return 'copied'
  } catch {
    // The browser said no. Trying the old way now would go around that.
    return 'failed'
  }
}

/**
 * Copies text, and tells you whether it worked, so that you can tell the person.
 * @returns how the last try ended (`idle` before the first one and while one runs), and the function that copies. Its promise gives the result of that one try and never rejects.
 */
export function useCopyToClipboard(): [state: 'idle' | CopyResult, copy: (text: string) => Promise<CopyResult>] {
  const [state, setState] = useState<'idle' | CopyResult>('idle')
  const latest = useRef(0)

  const copy = useCallback(async (text: string): Promise<CopyResult> => {
    latest.current += 1
    const id = latest.current
    // Back to idle first. Otherwise a second success changes nothing, and nobody hears it.
    setState('idle')
    const result = await copyText(text)
    if (id === latest.current) setState(result)
    return result
  }, [])

  return [state, copy]
}
