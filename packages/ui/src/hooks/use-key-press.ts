/* Adapted from useKeyPress in uidotdev/usehooks (MIT, Copyright (c) 2023 ui.dev), by way of e-ink-ui-lib 1.7.0. */
import { useEffect, useState } from 'react'
import { isComposing } from '../lib/composing.ts'

/**
 * Tells you whether a key is held down, such as Shift for showing more detail.
 * @param key - the name of the key as in `KeyboardEvent.key`, such as `Shift`
 * @returns `true` while the key is down. A key that chooses Chinese characters in an input method does not count. When the window loses the focus the key counts as released, because the browser no longer reports it.
 */
export function useKeyPress(key: string): boolean {
  const [pressed, setPressed] = useState(false)

  useEffect(() => {
    const down = (event: KeyboardEvent): void => {
      if (event.key === key && !isComposing(event)) setPressed(true)
    }
    const up = (event: KeyboardEvent): void => {
      if (event.key === key) setPressed(false)
    }
    const release = (): void => setPressed(false)
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', release)
    return () => {
      release()
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', release)
    }
  }, [key])

  return pressed
}
