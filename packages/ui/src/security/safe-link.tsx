import { useRender } from '@base-ui/react/use-render'
import type { ComponentProps, ReactElement } from 'react'
import { cn } from '../lib/cn.ts'
import { checkLinkTarget } from './paths.ts'

export type SafeLinkProps = Omit<ComponentProps<'a'>, 'href'> & {
  /** A same-origin path (`/reports`), a `mailto:` address, or an `https:` URL. */
  href: string
  /**
   * Renders another element, such as the router's link, with the checked `href`. Never set
   * `href` on the element itself: it would bypass the check.
   */
  render?: useRender.RenderProp | undefined
}

function currentOrigin(): string | undefined {
  return typeof window === 'undefined' ? undefined : window.location.origin
}

/** Adds `noopener noreferrer` to whatever `rel` the app set, without repeating a word. */
function externalRel(rel: string | undefined): string {
  const words = new Set((rel ?? '').split(/\s+/u).filter(Boolean))
  words.add('noopener')
  words.add('noreferrer')
  return [...words].join(' ')
}

/**
 * A link for Minerva's own destinations (spec 8.2). Allows same-origin paths, `mailto:` and
 * `https:`. Anything else, a `javascript:` URL or `//evil.example` among them, renders as plain
 * text, so a bad value from an API or a translation cannot become a working link. Links to other
 * origins get `rel="noopener noreferrer"`.
 *
 * For an address from an email, use `UntrustedUrl`, which never renders a link.
 *
 * Styled as shadcn's link, always underlined so it does not rely on colour (OPEN-QUESTIONS P3-3).
 */
export function SafeLink({ href, rel, className, render, children, ref, ...props }: SafeLinkProps): ReactElement {
  const target = checkLinkTarget(href, currentOrigin())
  const linkClassName = cn('text-foreground underline underline-offset-4 hover:decoration-2', className)

  const link = useRender({
    defaultTagName: 'a',
    render,
    ref,
    enabled: target !== undefined,
    props: {
      ...props,
      'data-slot': 'safe-link',
      className: linkClassName,
      children,
      href: target?.href,
      rel: target?.external ? externalRel(rel) : rel,
    },
  })
  if (link) return link

  if (process.env.NODE_ENV !== 'production') {
    console.warn(`SafeLink: "${String(href)}" is not a same-origin path, mailto: or https: address, so it renders as text (docs/components/safe-link.md).`)
  }
  return (
    <span data-slot="safe-link" data-blocked="" className={cn('text-foreground', className)}>
      {children}
    </span>
  )
}
