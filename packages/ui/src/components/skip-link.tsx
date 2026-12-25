import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn.ts'

/*
 * shadcn has no SkipLink. It is a plain link to an id on the same page, so it works before the
 * app's scripts have loaded. After that it moves focus itself: with a <base> address or a router
 * that keeps the page in the hash, following "#main" would leave the page.
 * It looks like a menu while it has focus.
 */

/** Every prop of `<a>` except `href`, and these. */
export type SkipLinkProps = Omit<ComponentProps<'a'>, 'href'> & {
  /**
   * The id of the element to jump to, without `#`.
   * @default 'main'
   */
  targetId?: string | undefined
  /**
   * The text of the link.
   * @default "Skip to main content", from the `ui` strings
   */
  children?: ReactNode
}

/**
 * Moves focus and the view to the target, and makes it focusable if it is not.
 * @param target - where to go
 */
function jumpTo(target: HTMLElement): void {
  target.scrollIntoView()
  target.focus({ preventScroll: true })
  if (document.activeElement === target) return
  target.tabIndex = -1
  target.focus({ preventScroll: true })
}

/**
 * Lets people who use a keyboard jump over the navigation. Hidden until it has focus. Put it first in the
 * page.
 * @renders `<a>`
 */
export function SkipLink({ targetId = 'main', className, children, onClick, onFocus, ...props }: SkipLinkProps): ReactElement {
  const { t } = useTranslation('ui')
  return (
    <a
      data-slot="skip-link"
      className={cn(
        'sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:flex focus:min-h-9 focus:items-center focus:px-3 focus:py-2 pointer-coarse:focus:min-h-11',
        'rounded-lg bg-popover font-body text-label font-normal text-popover-foreground no-underline shadow-raised ring-1 ring-border',
        'in-data-[ground=night]:focus-visible:shadow-focus-ring-night',
        className,
      )}
      onFocus={(event) => {
        onFocus?.(event)
        if (process.env.NODE_ENV !== 'production' && !document.getElementById(targetId)) {
          console.error(
            `SkipLink: no element has the id "${targetId}", so the link leads nowhere. Add it to the main content: <main id="${targetId}">. See docs/components/skip-link.md.`,
          )
        }
      }}
      onClick={(event) => {
        onClick?.(event)
        // The app handled it, or the reader wants a new tab or window.
        if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
        const target = document.getElementById(targetId)
        if (!target) return
        event.preventDefault()
        jumpTo(target)
      }}
      {...props}
      href={`#${encodeURIComponent(targetId)}`}
    >
      {children ?? t('skipLink.label')}
    </a>
  )
}
