/* Adapted from useEventListener in uidotdev/usehooks (MIT, Copyright (c) 2023 ui.dev), by way of e-ink-ui-lib 1.7.0. */
import { type RefObject, useEffect, useLayoutEffect, useRef } from 'react'

/**
 * Listens to an event of the window, the document or an element for as long as the component is there.
 * @param eventName - the event, such as `keydown`
 * @param handler - what happens then. It may be a new function on every render
 * @param target - `window`, `document`, or the ref of an element that is there from the first render
 * @param options - the options of `addEventListener`, such as `{ passive: true }`
 */
export function useEventListener<K extends keyof WindowEventMap>(
  eventName: K,
  handler: (event: WindowEventMap[K]) => void,
  target?: Window,
  options?: boolean | AddEventListenerOptions,
): void
export function useEventListener<K extends keyof DocumentEventMap>(
  eventName: K,
  handler: (event: DocumentEventMap[K]) => void,
  target: Document,
  options?: boolean | AddEventListenerOptions,
): void
export function useEventListener<K extends keyof HTMLElementEventMap, T extends HTMLElement = HTMLElement>(
  eventName: K,
  handler: (event: HTMLElementEventMap[K]) => void,
  target: RefObject<T | null>,
  options?: boolean | AddEventListenerOptions,
): void
export function useEventListener(
  eventName: string,
  handler: (event: Event) => void,
  target: RefObject<Element | null> | Window | Document = window,
  options?: boolean | AddEventListenerOptions,
): void {
  const latest = useRef(handler)
  useLayoutEffect(() => {
    latest.current = handler
  }, [handler])

  // Taken apart, so that options written in place don't add the listener again on every render.
  const { capture = false, once = false, passive, signal } = typeof options === 'object' ? options : { capture: options === true }

  useEffect(() => {
    // Not `'current' in target`: an element with the id "current" gives window that property too.
    const element = 'addEventListener' in target ? target : target.current
    if (!element) return
    const listener = (event: Event): void => latest.current(event)
    element.addEventListener(eventName, listener, { capture, once, ...(passive === undefined ? {} : { passive }), ...(signal ? { signal } : {}) })
    return () => element.removeEventListener(eventName, listener, { capture })
  }, [eventName, target, capture, once, passive, signal])
}
