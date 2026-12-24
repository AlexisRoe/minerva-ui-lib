import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * The three parts of the message are separate props and all are
 * required, so that no reply leaves out the thanks or the next step (spec 6.4). It takes no children.
 */

/** Every prop of `<div>`, except `children`, and these. */
export type ReporterFeedbackCardProps = Omit<ComponentProps<'div'>, 'children' | 'dangerouslySetInnerHTML'> & {
  /** Who answers, such as "IT team": a team, or a colleague who agreed to it. Not the reporter. */
  sender: string
  /** An `Avatar` of the sender. Give it `aria-hidden="true"`, because the name stands beside it. */
  avatar?: ReactNode
  /** The thanks: "Thanks for reporting this." Also when the email was harmless. */
  thanks: ReactNode
  /** What it was and what happened, in words: "It was a phishing email, and it is now in quarantine." */
  outcome: ReactNode
  /** One thing to do or to remember, not three. It may hold a link to a lesson. */
  recommendation: ReactNode
}

/**
 * The answer an employee gets after reporting an email. For the reporter's eyes only, never on a wall.
 * @renders `<div>`
 */
export function ReporterFeedbackCard({ sender, avatar, thanks, outcome, recommendation, className, ...rest }: ReporterFeedbackCardProps): ReactElement {
  const { children: _children, dangerouslySetInnerHTML: _html, ...props } = rest as ComponentProps<'div'>
  return (
    <div
      data-slot="reporter-feedback-card"
      className={cn(
        'flex flex-col gap-3 rounded-lg bg-sunken [--behind:var(--sunken)] p-4 font-body text-body font-light text-foreground shadow-card-ring-strong',
        className,
      )}
      {...props}
    >
      <div className="flex items-center gap-2.5">
        {avatar}
        <span data-slot="reporter-feedback-card-sender" className="font-ui text-label leading-normal font-medium tracking-normal">
          {sender}
        </span>
      </div>
      <p data-slot="reporter-feedback-card-thanks">{thanks}</p>
      <p data-slot="reporter-feedback-card-outcome">{outcome}</p>
      <p data-slot="reporter-feedback-card-recommendation">{recommendation}</p>
    </div>
  )
}
