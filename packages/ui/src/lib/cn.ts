import { type ClassValue, clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'
import { radius, semantic, shadows, text } from './tokens.ts'

/*
 * tailwind-merge does not know Minerva's custom names, so cn('text-label text-white') would drop
 * text-label (spec 5.1). Teach it every text role, radius and shadow from the token source.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: text.map((t) => t.name),
      radius: radius.map((r) => r.name),
      shadow: [...shadows.map((s) => s.name), ...semantic.filter((s) => s.paper.startsWith('shadow:')).map((s) => s.name)],
    },
  },
})

/** Joins class names and resolves Tailwind conflicts, knowing Minerva's tokens. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
