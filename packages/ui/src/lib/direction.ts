import { type Context, createContext, use } from 'react'

/* Shared by what follows the direction of the page, or of the `Direction` around it. */

/** The language of a part of the page, and the direction it is read in. */
export interface PartLanguage {
  /** The language, such as `ar`. */
  lang: string
  /** Where a line starts: `ltr` at the left, `rtl` at the right. */
  dir: 'ltr' | 'rtl'
}

/** Set by `Direction`. Nothing around it means: the page itself, where `<html>` says both. */
export const PartContext: Context<PartLanguage | undefined> = createContext<PartLanguage | undefined>(undefined)

/** For a portal. It stands on `<body>`, outside the element of `Direction`, so it has to say both again. */
export const usePart = (): PartLanguage | undefined => use(PartContext)

/**
 * Turns a drawing that points along the line, such as "next". `--turn` comes from styles.css. Not
 * Tailwind's `rtl:`, which also turns what is inside `dir="ltr"` on a page from right to left.
 */
export const turned = 'rotate-(--turn)'
