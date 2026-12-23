import type { ComponentProps, ReactElement } from 'react'
import { Code } from '../components/code.tsx'
import { cn } from '../lib/cn.ts'
import { useNightOnly } from '../lib/night-only.ts'
import { UntrustedText } from '../security/untrusted-text.tsx'

/*
 * DESIGN.md, Finding Bubble. The order is fixed: what was checked, the finding in a plain sentence,
 * then the technical detail. A finding quotes the email it is about, so both texts go through
 * UntrustedText (threat model TM1). Closed on purpose (spec 6.2): strings, no children.
 */

/** A long address breaks anywhere, so the attacker's text cannot make the page wider than the screen. */
const wrap = 'wrap-anywhere'

export type FindingBubbleProps = Omit<ComponentProps<'div'>, 'children' | 'dangerouslySetInnerHTML'> & {
  /** What was checked: "Sender", "Links", "Attachment". */
  label: string
  /** One plain sentence, for someone without security expertise. */
  finding: string
  /** The technical side, such as a header or an address. */
  detail?: string | undefined
}

/** One finding about an email, explained in plain language. Midnight only. It never gives a verdict by colour. */
export function FindingBubble({ label, finding, detail, className, ref: outer, ...rest }: FindingBubbleProps): ReactElement {
  const { children: _children, dangerouslySetInnerHTML: _html, ...props } = rest as ComponentProps<'div'>
  const ref = useNightOnly<HTMLDivElement>('FindingBubble', outer)
  return (
    <div
      data-slot="finding-bubble"
      className={cn('flex min-w-0 flex-col gap-1 rounded-lg bg-muted p-3 font-body text-body font-light text-muted-foreground', className)}
      {...props}
      ref={ref}
    >
      <p data-slot="finding-bubble-label" className="font-interface text-label leading-[1.2] font-semibold tracking-normal text-foreground">
        {label}
      </p>
      <p data-slot="finding-bubble-finding">
        <UntrustedText text={finding} className={wrap} />
      </p>
      {detail !== undefined && (
        <p data-slot="finding-bubble-detail">
          <Code>
            <UntrustedText text={detail} className={wrap} />
          </Code>
        </p>
      )}
    </div>
  )
}
