import { type Context, createContext, type ReactElement, type RefObject, use, useEffect } from 'react'
import { cn } from './cn.ts'

/* Shared by the components that open above the page. */

const fade = 'transition-opacity duration-120 data-starting-style:opacity-0 data-ending-style:opacity-0'
/* The panel also zooms from 95%, as in shadcn (OPEN-QUESTIONS P2-9). Reduced motion turns it off. */
const fadeAndZoom =
  'transition-[opacity,scale] duration-120 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0'

/** The backdrop: Veil on Paper, 60% black on Midnight (spec 5.3). */
export const backdropClass: string = cn('fixed inset-0 z-50 bg-overlay', fade)

/** The centred panel: a white card on Paper, Night Card on Midnight (DESIGN.md, Dialog). */
export const panelClass: string = cn(
  'fixed top-1/2 left-1/2 z-50 grid w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4',
  'rounded-xl bg-popover p-6 text-popover-foreground shadow-card',
  // Secondary buttons on a white card take the darker fill (DESIGN.md, Secondary Button).
  '[--secondary:var(--secondary-on-card)] [--secondary-fill:var(--secondary-fill-on-card)]',
  fadeAndZoom,
)

/** A small panel placed next to its trigger (DESIGN.md, List Popup): card shadow and hairline ring. */
export const popupClass: string = cn(
  'origin-(--transform-origin) rounded-lg bg-popover text-popover-foreground shadow-card ring-1 ring-border',
  '[--secondary:var(--secondary-on-card)] [--secondary-fill:var(--secondary-fill-on-card)]',
  fadeAndZoom,
)

export const headerClass = 'flex flex-col gap-2'
/** Stacked on narrow screens, the last action on top; in a row from 640px. */
export const footerClass = 'flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end'
/** Card Title: Inter 20px at 600. */
export const titleClass = 'font-display text-title font-semibold'
/** Around a title, so a long one ends before the close button in the corner. */
export const beforeClose = 'in-data-[close-button]:pr-10'
/** The close button, in the top right corner. It comes last, so focus starts on the content. */
export const closeClass = 'absolute top-4 right-4 z-10'
export const descriptionClass = 'font-body text-body font-light text-muted-foreground'

/** Set by the title part, read after the content has rendered. */
export const TitleContext: Context<RefObject<boolean> | null> = createContext<RefObject<boolean> | null>(null)

/** Tells the surrounding content that it has a title. */
export function useMarkTitle(): void {
  const title = use(TitleContext)
  useEffect(() => {
    if (title) title.current = true
  }, [title])
}

/** Logs an error in development when the content has no title (spec 6.3). Render it after the children. */
export function TitleCheck({ title, name, doc }: { title: RefObject<boolean>; name: string; doc: string }): ReactElement | null {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' && !title.current) {
      console.error(
        `${name}Content has no ${name}Title. Screen readers announce a dialog by its title, so add <${name}Title> inside <${name}Content>. See docs/components/${doc}.md.`,
      )
    }
  }, [title, name, doc])
  return null
}
