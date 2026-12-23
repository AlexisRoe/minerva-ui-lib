import { type Ref, type RefObject, useEffect, useImperativeHandle, useRef } from 'react'

/*
 * Violet and the finding bubbles belong to Midnight (spec 5.4). Attach the ref to the component's
 * element: in development it logs an error when the ground there is Paper. `outer` is the app's own
 * ref, which gets the same element.
 */
export function useNightOnly<T extends HTMLElement>(name: string, outer?: Ref<T>): RefObject<T | null> {
  const ref = useRef<T>(null)
  useImperativeHandle(outer, () => ref.current as T, [])
  // After the layout effects, so useGround('night') in the same view has already run.
  useEffect(() => {
    if (process.env.NODE_ENV === 'production') return
    const ground = ref.current?.closest<HTMLElement>('[data-ground]')?.dataset.ground
    if (ground !== 'night') {
      console.error(
        `${name} belongs on Midnight, but the ground is Paper. Call useGround('night') in the view that shows it. See docs/components/suggested-action.md.`,
      )
    }
  }, [name])
  return ref
}
