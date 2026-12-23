import type { ReactElement } from 'react'
import { Button, type ButtonProps } from '../components/button.tsx'
import { withClassName } from '../lib/cn.ts'
import { useNightOnly } from '../lib/night-only.ts'

/*
 * DESIGN.md, Violet CTA and its ghost sibling. Minerva suggests, the administrator decides: so the
 * suggestion cannot be rendered without another way beside it (spec 6.4).
 */

/** The Violet CTA is a little larger than Button: 12px by 16px. */
const size = 'px-4 py-3'

export type AlternativeActionProps = Omit<ButtonProps, 'variant'>

/** The other way, such as "Mark as safe". As easy to reach as the suggestion. Midnight only. */
export function AlternativeAction({ className, ref: outer, ...props }: AlternativeActionProps): ReactElement {
  const ref = useNightOnly<HTMLElement>('AlternativeAction', outer)
  return <Button data-slot="alternative-action" variant="secondary" className={withClassName(size, className)} {...props} ref={ref} />
}

export type SuggestedActionProps = Omit<ButtonProps, 'variant'> & {
  /** What the administrator can do instead: an AlternativeAction. It is rendered right after the suggestion. */
  alternative: ReactElement
}

/** What Minerva suggests next, such as "Quarantine email". The only violet button. Midnight only. */
export function SuggestedAction({ alternative, className, ref: outer, ...props }: SuggestedActionProps): ReactElement {
  const ref = useNightOnly<HTMLElement>('SuggestedAction', outer)
  if (process.env.NODE_ENV !== 'production' && !alternative) {
    console.error(
      'SuggestedAction has no alternative. The administrator decides, so pass <AlternativeAction> as `alternative`. See docs/components/suggested-action.md.',
    )
  }
  return (
    <>
      <Button data-slot="suggested-action" variant="primary" className={withClassName(`${size} text-violet-cta-ink`, className)} {...props} ref={ref} />
      {alternative}
    </>
  )
}
