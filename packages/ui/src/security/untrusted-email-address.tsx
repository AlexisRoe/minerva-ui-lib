import type { ComponentProps, ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn.ts'
import { shorten } from './characters.ts'
import { analyseEmailAddress } from './email-address.ts'
import { MarkedText } from './marked-text.tsx'
import { Note } from './note.tsx'

/** Characters before the @ that are kept. The domain is never cut. */
export const UNTRUSTED_EMAIL_ADDRESS_MAX_LENGTH = 200

export type UntrustedEmailAddressProps = Omit<ComponentProps<'span'>, 'children' | 'dangerouslySetInnerHTML' | 'dir'> & {
  /** The email address from the untrusted source, exactly as it arrived, without a display name. */
  address: string
  /**
   * Characters before the @ to show. The domain is always shown in full.
   * @default 200
   */
  maxLength?: number | undefined
}

/**
 * Shows an email address from a hostile source as text, never as a link. A non-ASCII domain is shown
 * in Punycode with a note, as in UntrustedUrl, so a look-alike cannot pass as the real one. Hidden
 * characters become markers. Judging the address is the backend's job (ADR 0026).
 *
 * Closed on purpose (spec 6.2): it takes a string, not children.
 */
export function UntrustedEmailAddress(props: UntrustedEmailAddressProps): ReactElement {
  const {
    address,
    maxLength = UNTRUSTED_EMAIL_ADDRESS_MAX_LENGTH,
    className,
    children: _children,
    dangerouslySetInnerHTML: _html,
    dir: _dir,
    ...rest
  } = props as UntrustedEmailAddressProps & Pick<ComponentProps<'span'>, 'children' | 'dangerouslySetInnerHTML' | 'dir'>
  const { t } = useTranslation('ui')
  const { local, domain, punycode } = analyseEmailAddress(typeof address === 'string' ? address : String(address ?? ''))
  const short = shorten(local, maxLength)
  return (
    <span
      data-slot="untrusted-email-address"
      data-punycode={punycode || undefined}
      className={cn('inline-flex max-w-full flex-col items-start gap-1.5 wrap-anywhere', className)}
      {...rest}
    >
      {/* Addresses read left to right. The part before @ is isolated, so it cannot move the domain. */}
      <bdi dir="ltr">
        <bdi>
          <MarkedText text={short.text} />
        </bdi>
        {short.truncated && <span aria-hidden="true">…@</span>}
        <span data-slot="untrusted-email-address-domain">
          <MarkedText text={domain} />
        </span>
      </bdi>
      {short.truncated && (
        <span data-slot="untrusted-text-truncated" className="font-body text-caption text-muted-foreground">
          {t('security.truncated', { shown: short.shown, total: short.total })}
        </span>
      )}
      {punycode && <Note slot="untrusted-email-address-note">{t('security.url.punycode')}</Note>}
    </span>
  )
}
