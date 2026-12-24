import { type ClassValue, clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'
import { radiusNames, shadowNames, textNames } from './merge-names.ts'

/*
 * tailwind-merge does not know Minerva's custom names, so cn('text-label text-white') would drop
 * text-label (spec 5.1). Teach it every text role, radius and shadow, generated from the token source.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [...textNames],
      radius: [...radiusNames],
      shadow: [...shadowNames],
    },
  },
})

/**
 * Joins class names. Where two Tailwind classes disagree, the last one wins.
 * @param inputs - class names, lists, or objects such as `{ 'bg-card': selected }`
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

/** Base UI accepts `className` as a string or as a function of the component's state. */
export type StatefulClassName<State> = string | ((state: State) => string | undefined) | undefined

/**
 * Puts the component's own classes first and the app's after them, for both forms of `className`.
 * @param base - the component's classes
 * @param className - what the app passed
 */
export function withClassName<State>(base: string, className: StatefulClassName<State>): string | ((state: State) => string) {
  if (typeof className === 'function') return (state: State) => cn(base, className(state))
  return cn(base, className)
}
