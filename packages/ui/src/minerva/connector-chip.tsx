import type { ReactElement } from 'react'
import { cn } from '../lib/cn.ts'
import { SafeLink, type SafeLinkProps } from '../security/safe-link.tsx'

/* DESIGN.md, Footer Connector Chip. The target is checked, as in Link. */

export type ConnectorChipProps = SafeLinkProps

/**
 * Leads to a connector: the Outlook add-on, Microsoft Exchange, Google, AWS. The only component that
 * may show a provider's name or logo, because Minerva does not depend on one.
 */
export function ConnectorChip({ className, ...props }: ConnectorChipProps): ReactElement {
  return (
    <SafeLink
      data-slot="connector-chip"
      className={cn(
        'inline-flex min-h-9 w-fit items-center gap-2 rounded-chip bg-connector-chip px-2.5 font-body text-label font-light text-anchor no-underline pointer-coarse:min-h-11',
        '[&_img]:size-4 [&_svg]:size-4 [&_svg]:shrink-0',
        className,
      )}
      {...props}
    />
  )
}
