import { useRender } from '@base-ui/react/use-render'
import { type ComponentProps, isValidElement, type ReactElement } from 'react'
import { cn } from '../lib/cn.ts'
import { checkLinkTarget } from './paths.ts'

/** Every prop of `<a>`, and these. */
export type SafeLinkProps = Omit<ComponentProps<'a'>, 'href'> & {
  /** Where the link leads: a path of your app such as `/reports`, a part of the same page such as `#findings`, a `mailto:` address, or an `https:` URL. Anything else is shown as text. */
  href: string
  /** Your own value is kept. Links to other origins also get `noopener noreferrer`. */
  rel?: string | undefined
  /** Names the part for styles and tests. Components built on `SafeLink`, such as `Link`, set their own. */
  'data-slot'?: string | undefined
  /** Renders another element with the checked `href`, such as your router's link. Never set `href` on that element. */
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

/* Spec 8.2. Styled as shadcn's link, always underlined so it does not rely on colour. */

/**
 * A link to one of Minerva's own destinations. A bad value from an API or a translation, such as a
 * `javascript:` URL, cannot become a working link. For an address from an email, use `UntrustedUrl`.
 * @renders `<a>`, or `<span>` for a refused target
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
        : `SafeLink: "${String(href)}" is not a same-origin path, #part of the page, mailto: or https: address, so it renders as text (docs/components/safe-link.md).`,
    )
  }
  return (
    <span data-slot="safe-link" data-blocked="" className={cn('text-foreground', className)}>
      {children}
    </span>
  )
}
