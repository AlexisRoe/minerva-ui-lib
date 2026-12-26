import { useState } from 'react'
import { useMediaQuery } from './use-media-query.ts'
import { useTimeout } from './use-timeout.ts'

/** Where the cover is: over the page, fading out, or gone. It only moves forward. */
export type InitialLoadingPhase = 'covering' | 'leaving' | 'gone'

/** What the cover waits for, and how it goes. */
export interface InitialLoadingOptions {
  /** Whether the page is complete. Set it after an error too, or the page stays covered. */
  ready: boolean
  /**
   * The shortest time the cover stays, in milliseconds, so that it never only flashes.
   * @default 0
   */
  minimumMs?: number | undefined
  /**
   * How long your CSS fades the cover out, in milliseconds. With reduced motion there is no fade.
   * @default 0
   */
  fadeMs?: number | undefined
}

/** What to draw now. */
export interface InitialLoading {
  /** Where the cover is. Take it off the page once it is `gone`. */
  phase: InitialLoadingPhase
  /** Whether the content behind the cover must stay out of reach. Give it to `inert`. */
  covering: boolean
}

/**
 * Times a cover over a page that would otherwise fill up piece by piece. It stays until the page is
 * ready and a minimum time has passed, whichever comes later, and never comes back.
 * @param options - what to wait for, and how long
 * @returns where the cover is, and whether the content is out of reach.
 */
export function useInitialLoading(options: InitialLoadingOptions): InitialLoading {
  const { ready, minimumMs = 0, fadeMs = 0 } = options
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)', false)
  const [phase, setPhase] = useState<InitialLoadingPhase>('covering')
  const [waited, setWaited] = useState(minimumMs <= 0)

  let next = phase
  if (next === 'covering' && ready && waited) next = 'leaving'
  if (next === 'leaving' && (reducedMotion || fadeMs <= 0)) next = 'gone'
  // While rendering, so the page never shows a step that is over.
  if (next !== phase) setPhase(next)

  useTimeout(() => setWaited(true), waited ? null : minimumMs)
  useTimeout(() => setPhase('gone'), next === 'leaving' ? fadeMs : null)

  return { phase: next, covering: next === 'covering' }
}
