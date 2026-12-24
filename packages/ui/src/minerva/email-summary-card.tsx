import { type ComponentProps, type ReactElement, type ReactNode, useId } from 'react'
import { useTranslation } from 'react-i18next'
import { DescriptionDetails, DescriptionItem, DescriptionList, DescriptionTerm } from '../components/description-list.tsx'
import { cn } from '../lib/cn.ts'
import { UntrustedEmailAddress } from '../security/untrusted-email-address.tsx'
import { UntrustedText } from '../security/untrusted-text.tsx'
import { UntrustedUrl } from '../security/untrusted-url.tsx'

/*
 * Threat model TM1. Everything inside the ringed card came from an
 * attacker: it takes strings only, and each one goes through /security. Minerva's own buttons stand
 * below the ring and never in it, so an email cannot pass as Minerva's interface. For the same reason
 * the addresses have no copy button here.
 *
 * Closed on purpose (spec 6.2): no children.
 */

/** A long word breaks anywhere, so the attacker's text cannot make the page wider than the screen. */
const wrap = 'wrap-anywhere'

/** Every prop of `<div>`, except `children`, and these. */
export type EmailSummaryCardProps = Omit<ComponentProps<'div'>, 'children' | 'dangerouslySetInnerHTML'> & {
  /** The display name, exactly as it arrived. Shown as text, whatever it contains. */
  sender: string
  /** The address behind the name. Pass it whenever you have it: the two often disagree. A non-ASCII domain is shown in Punycode. */
  address?: string | undefined
  /** The subject, exactly as it arrived. Shown as text, whatever it contains. */
  subject: string
  /** When it arrived, formatted for the reader. */
  received?: string | undefined
  /** The addresses the email links to. Shown as text, never as links. */
  links?: readonly string[] | undefined
  /** The file names of the attachments. */
  attachments?: readonly string[] | undefined
  /** Minerva's own buttons. They stand below the ring, so an email cannot pass as one of them. */
  actions?: ReactNode
}

/** The same address can stand in an email twice, so the position is part of the key. */
const keyed = (values: readonly string[]): { key: string; value: string }[] => values.map((value, index) => ({ key: `${index}:${value}`, value }))

/**
 * A reported or quarantined email, quoted inside a ring, with Minerva's actions below it.
 * @renders `<div>` with a `<section>`
 */
export function EmailSummaryCard({
  sender,
  address,
  subject,
  received,
  links = [],
  attachments = [],
  actions,
  className,
  ...rest
}: EmailSummaryCardProps): ReactElement {
  const { children: _children, dangerouslySetInnerHTML: _html, ...props } = rest as ComponentProps<'div'>
  const { t } = useTranslation('ui')
  const label = useId()
  const row = (name: string, value: ReactNode): ReactElement => (
    <DescriptionItem>
      <DescriptionTerm>{t(`emailSummaryCard.${name}`)}</DescriptionTerm>
      {value}
    </DescriptionItem>
  )
  return (
    <div data-slot="email-summary-card" className={cn('flex min-w-0 flex-col gap-4', className)} {...props}>
      <section
        data-slot="email-summary-card-email"
        aria-labelledby={label}
        className={cn(
          'flex min-w-0 flex-col gap-3 rounded-xl bg-card [--behind:var(--card)] p-6 text-card-foreground shadow-card-ring',
          // The ring of the shadow cannot be seen on Midnight. The hairline there is the List Popup's.
          'in-data-[ground=night]:shadow-card in-data-[ground=night]:ring-1 in-data-[ground=night]:ring-border',
        )}
      >
        <p id={label} className="font-body text-label font-light text-muted-foreground">
          {t('emailSummaryCard.label')}
        </p>
        <DescriptionList>
          {row(
            'subject',
            <DescriptionDetails>
              <UntrustedText text={subject} className={wrap} />
            </DescriptionDetails>,
          )}
          {row(
            'sender',
            <DescriptionDetails>
              <UntrustedText text={sender} className={wrap} />
            </DescriptionDetails>,
          )}
          {address !== undefined &&
            row(
              'address',
              <DescriptionDetails>
                <UntrustedEmailAddress address={address} />
              </DescriptionDetails>,
            )}
          {received !== undefined &&
            row(
              'received',
              <DescriptionDetails>
                <UntrustedText text={received} className={wrap} />
              </DescriptionDetails>,
            )}
          {links.length > 0 &&
            row(
              'links',
              keyed(links).map(({ key, value }) => (
                <DescriptionDetails key={key}>
                  <UntrustedUrl url={value} copyable={false} className={wrap} />
                </DescriptionDetails>
              )),
            )}
          {attachments.length > 0 &&
            row(
              'attachments',
              keyed(attachments).map(({ key, value }) => (
                <DescriptionDetails key={key}>
                  <UntrustedText text={value} className={wrap} />
                </DescriptionDetails>
              )),
            )}
        </DescriptionList>
      </section>
      {actions !== undefined && actions !== null && (
        <div data-slot="email-summary-card-actions" className="flex flex-wrap items-center gap-2.5">
          {actions}
        </div>
      )}
    </div>
  )
}
