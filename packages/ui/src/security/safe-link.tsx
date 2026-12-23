import { useRender } from '@base-ui/react/use-render'
import { type ComponentProps, isValidElement, type ReactElement } from 'react'
import { cn } from '../lib/cn.ts'
import { checkLinkTarget } from './paths.ts'

export type SafeLinkProps = Omit<ComponentProps<'a'>, 'href'> & {
  /** A same-origin path (`/reports`), a `mailto:` address, or an `https:` URL. */
  href: string
  /** Set by the components built on SafeLink, such as Link. */
  'data-slot'?: string | undefined
  /**
   * Renders another element, such as the router's link, with the checked `href`. An element
   * that sets its own `href` is refused, because Base UI would let it replace the checked one.
   */
  render?: ReactElement | ((props: ComponentProps<'a'>) => ReactElement) | undefined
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
  // Base UI merges an element's own props over the component's, so its href would win.
  const ownHref = isValidElement<{ href?: unknown }>(render) && render.props.href !== undefined
  const target = ownHref ? undefined : checkLinkTarget(href, currentOrigin())
  const linkClassName = cn('text-foreground underline underline-offset-4 hover:decoration-2', className)

  const link = useRender({
    defaultTagName: 'a',
    render,
    ref,
    enabled: target !== undefined,
    props: {
      'data-slot': 'safe-link',
      ...props,
      className: linkClassName,
      children,
      href: target?.href,
      rel: target?.external ? externalRel(rel) : rel,
    },
  })
  if (link) return link

  if (process.env.NODE_ENV !== 'production') {
    console.warn(
      ownHref
        ? "SafeLink: the element in `render` sets its own href, which would bypass the check, so it renders as text. Pass the target as SafeLink's href."
        : `SafeLink: "${String(href)}" is not a same-origin path, mailto: or https: address, so it renders as text (docs/components/safe-link.md).`,
    )
  }
  return (
    <span data-slot="safe-link" data-blocked="" className={cn('text-foreground', className)}>
      {children}
    </span>
  )
}
