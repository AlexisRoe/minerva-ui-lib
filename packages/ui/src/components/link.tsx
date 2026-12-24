import type { ReactElement } from 'react'
import { SafeLink, type SafeLinkProps } from '../security/safe-link.tsx'

/*
 * shadcn has no Link; its Button page styles a plain anchor. Minerva's Link is SafeLink under its
 * everyday name, with the same check and the same look, so that no link in
 * an app goes around the check (spec 8.2).
 */

/** Every prop of `<a>`, with a checked `href` and `render`. */
export type LinkProps = SafeLinkProps

/**
 * Goes to another page. Name the destination: "Your reports", not "Click here".
 * @renders `<a>`, or text when the target is blocked
 */
export function Link(props: LinkProps): ReactElement {
  return <SafeLink data-slot="link" {...props} />
}
