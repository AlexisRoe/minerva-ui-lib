import { type Context, createContext, type ReactElement, type RefObject, use, useEffect } from 'react'
import { cn } from './cn.ts'

/* Shared by the components that open above the page. */

const fade = 'transition-opacity duration-120 data-starting-style:opacity-0 data-ending-style:opacity-0'
/* The panel also zooms from 95%, as in shadcn. Reduced motion turns it off. */
const fadeAndZoom =
  'transition-[opacity,scale] duration-120 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0'

/** Dims the page behind a panel. */
export const backdropClass: string = cn('fixed inset-0 z-50 bg-overlay', fade)

/** A panel in the middle of the window. */
export const panelClass: string = cn(
  'fixed top-1/2 left-1/2 z-50 grid w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4',
  'rounded-xl bg-popover [--behind:var(--popover)] p-6 text-popover-foreground shadow-raised ring-2 ring-border',
  fadeAndZoom,
)

/** A small panel next to what opened it. */
export const popupClass: string = cn(
  'origin-(--transform-origin) rounded-lg bg-popover [--behind:var(--popover)] text-popover-foreground shadow-raised ring-1 ring-border',
  fadeAndZoom,
)

/** Title and description of a panel. */
export const headerClass = 'flex flex-col gap-2'
/** The actions of a panel, under a line. The last one is the main one. */
export const footerClass = '-mx-6 mt-2 flex flex-col-reverse gap-2.5 border-t border-border px-6 pt-6 sm:flex-row sm:justify-end'
/** The title of a panel. */
export const titleClass = 'font-display text-title font-black wrap-break-word'
/** Around a title, so a long one ends before the close button in the corner. */
export const beforeClose = 'in-data-[close-button]:pe-10'
/** The close button, in the top corner at the end of the line. It comes last, so focus starts on the content. */
export const closeClass = 'absolute top-4 end-4 z-10'
/** The sentence below the title. */
export const descriptionClass = 'font-body text-body font-normal text-muted-foreground'

/** Set by the title part, read after the content has rendered. */
export const TitleContext: Context<RefObject<boolean> | null> = createContext<RefObject<boolean> | null>(null)

/** Tells the surrounding content that it has a title. */
export function useMarkTitle(): void {
  const title = use(TitleContext)
  useEffect(() => {
    if (title) title.current = true
  }, [title])
}

/** Tells developers when a panel has no title, which screen readers need. Render it after the children. */
export function TitleCheck({
  title,
  name,
  doc,
}: {
  /** Set to true by the title. */
  title: RefObject<boolean>
  /** The component in the message, such as `Dialog`. */
  name: string
  /** Its page in the docs, without `.md`. */
  doc: string
}): ReactElement | null {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' && !title.current) {
      console.error(
        `${name}Content has no ${name}Title. Screen readers announce a dialog by its title, so add <${name}Title> inside <${name}Content>. See docs/components/${doc}.md.`,
      )
    }
  }, [title, name, doc])
  return null
}
