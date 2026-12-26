import { type Ground, useGround } from '../app/ground.ts'
import { useMediaQuery } from './use-media-query.ts'

/**
 * Gives a view the dark ground when the system asks for a dark mode, and the light one otherwise.
 * It follows a change while the page is open. Call it once per view, in place of `useGround`. The
 * ground from before comes back when the component goes away.
 * @returns the ground, `paper` (light) or `night` (dark), for the few things CSS cannot do.
 */
export function useSystemGround(): Ground {
  const ground = useMediaQuery('(prefers-color-scheme: dark)', false) ? 'night' : 'paper'
  useGround(ground)
  return ground
}
