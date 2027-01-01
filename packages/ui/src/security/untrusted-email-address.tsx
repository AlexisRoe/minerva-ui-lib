import type { ComponentProps, ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn.ts'
import { cutNote, directionOf, shorten, shortenDomain } from './characters.ts'
import { analyseEmailAddress } from './email-address.ts'
import { MarkedText } from './marked-text.tsx'
import { Note } from './note.tsx'

/** Characters before the @ that are kept. A domain that can exist is never cut. */
export const UNTRUSTED_EMAIL_ADDRESS_MAX_LENGTH = 200

/** Every prop of `<span>`, except `children`, `dangerouslySetInnerHTML` and `dir`, and these. */
export type UntrustedEmailAddressProps = Omit<ComponentProps<'span'>, 'children' | 'dangerouslySetInnerHTML' | 'dir'> & {
  /** The email address from the untrusted source, exactly as it arrived, without a display name. */
  address: string
  /**
   * How many characters before the @ to show. The domain is never cut, unless it has
   * hidden or foreign characters and is longer than any real one. Then its last 253 are shown.
   * @default 200
   */
  maxLength?: number | undefined
  /** Layout and type size, such as `text-label`. */
  className?: string | undefined
}

/* Closed on purpose (spec 6.2): it takes a string, not children. Judging is the backend's job (ADR 0026). */

/**
 * Shows an email address from a hostile source, such as the sender of a reported email, so that a
 * look-alike cannot pass as the real one. It is text, never a link, and never a verdict.
 * @renders `<span>`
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
  // Not in the isolate: at the end of an Arabic name it would stand at the left, away from the domain.
  const sign = short.truncated || directionOf(short.text) !== 'rtl' ? undefined : /[@\uFF20\uFE6B]$/.exec(short.text)?.[0]
  const shortDomain = shortenDomain(domain)
  const cut = cutNote([short, shortDomain])
  return (
    <span
      data-slot="untrusted-email-address"
      data-punycode={punycode || undefined}
      className={cn('inline-flex max-w-full flex-col items-start gap-1.5 tracking-normal normal-case wrap-anywhere', className)}
      {...rest}
    >
      {/* Addresses read left to right. The part before @ is isolated, so it cannot move the domain. */}
      <bdi dir="ltr">
        <bdi>
          <MarkedText text={sign ? short.text.slice(0, -1) : short.text} />
        </bdi>
        {sign && <span>{sign}</span>}
        {short.truncated && <span aria-hidden="true">…@</span>}
        <span data-slot="untrusted-email-address-domain">
          {shortDomain.truncated && <span aria-hidden="true">…</span>}
          <MarkedText text={shortDomain.text} />
        </span>
      </bdi>
      {cut && (
        <span data-slot="untrusted-text-truncated" className="font-body text-caption text-muted-foreground">
          {t('security.truncated', cut)}
        </span>
      )}
      {punycode && <Note slot="untrusted-email-address-note">{t('security.url.punycode')}</Note>}
    </span>
  )
}
