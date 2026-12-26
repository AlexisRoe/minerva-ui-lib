import { Copy } from 'lucide-react'
import type { ComponentProps, ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../components/button.tsx'
import { Input } from '../components/input.tsx'
import { useCopyToClipboard } from '../hooks/use-copy-to-clipboard.ts'
import { cn } from '../lib/cn.ts'
import { cutNote, shorten, shortenDomain } from './characters.ts'
import { MarkedText } from './marked-text.tsx'
import { Note } from './note.tsx'
import { UntrustedText } from './untrusted-text.tsx'
import { analyseUrl } from './url.ts'

/** Characters kept of what follows the host, and of the name before it. A host that can exist is never cut. */
export const UNTRUSTED_URL_MAX_LENGTH = 200

/** Every prop of `<span>`, except `children`, `dangerouslySetInnerHTML` and `dir`, and these. */
export type UntrustedUrlProps = Omit<ComponentProps<'span'>, 'children' | 'dangerouslySetInnerHTML' | 'dir'> & {
  /** The address from the untrusted source, exactly as it arrived. */
  url: string
  /**
   * How many characters of path, query and fragment to show, and of a name before the host. The host is
   * never cut, unless it is in its coded form and longer than any real one. Then its last 253 are shown.
   * @default 200
   */
  maxLength?: number | undefined
  /**
   * Shows the "Copy address" button, for people who pass the address on in a ticket or chat.
   * @default true
   */
  copyable?: boolean | undefined
  /** Layout and type size, such as `text-label`. */
  className?: string | undefined
}

/*
 * Spec 8.2. Closed on purpose (spec 6.2): it takes a string, not children. Judging an address is the
 * backend's job (ADR 0026): this component only shows it safely.
 */

/**
 * Shows a web address from a hostile source, so that a reader sees where it would really lead. It is
 * text, never a link, and never a verdict.
 * @renders `<span>`
 */
export function UntrustedUrl(props: UntrustedUrlProps): ReactElement {
  const {
    url,
    maxLength = UNTRUSTED_URL_MAX_LENGTH,
    copyable = true,
    className,
    children: _children,
    dangerouslySetInnerHTML: _html,
    dir: _dir,
    ...rest
  } = props as UntrustedUrlProps & Pick<ComponentProps<'span'>, 'children' | 'dangerouslySetInnerHTML' | 'dir'>
  const { t } = useTranslation('ui')
  const [copyState, copy] = useCopyToClipboard()
  const value = typeof url === 'string' ? url : String(url ?? '')
  const { parts, punycode, hiddenLeftOut, defanged } = analyseUrl(value)

  // Not an address with a host, such as `javascript:alert(1)`: shown as untrusted text, no button.
  if (!parts || defanged === undefined) {
    return <UntrustedText data-slot="untrusted-url" text={value} maxLength={maxLength} className={cn('font-body text-foreground', className)} {...rest} />
  }

  const userinfo = shorten(parts.userinfo, maxLength)
  const host = shortenDomain(parts.host)
  const restShort = shorten(parts.rest, maxLength)
  const cut = cutNote([userinfo, host, restShort])

  return (
    <span
      data-slot="untrusted-url"
      data-punycode={punycode || undefined}
      className={cn('inline-flex max-w-full flex-col items-start gap-1.5 font-body tracking-normal text-foreground normal-case', className)}
      {...rest}
    >
      {/* Addresses read left to right. Isolated, so right-to-left text in the path cannot move the host. */}
      <bdi dir="ltr" className="break-all">
        {parts.scheme && <span className="text-muted-foreground">{`${parts.scheme}//`}</span>}
        {parts.userinfo && (
          <span data-slot="untrusted-url-userinfo" className="text-muted-foreground">
            <MarkedText text={userinfo.text} />
            {userinfo.truncated && <span aria-hidden="true">…</span>}@
          </span>
        )}
        <span data-slot="untrusted-url-host" className="font-body font-bold text-foreground">
          {host.truncated && <span aria-hidden="true">…</span>}
          {host.text}
        </span>
        {parts.port && <span className="text-muted-foreground">:{parts.port}</span>}
        {parts.rest && (
          <span className="text-muted-foreground">
            <MarkedText text={restShort.text} />
            {restShort.truncated && <span aria-hidden="true">…</span>}
          </span>
        )}
      </bdi>
      {cut && (
        <span data-slot="untrusted-text-truncated" className="font-body text-caption text-muted-foreground">
          {t('security.truncated', cut)}
        </span>
      )}
      {punycode && <Note slot="untrusted-url-note">{t('security.url.punycode')}</Note>}
      {hiddenLeftOut && <Note slot="untrusted-url-note">{t('security.url.hiddenLeftOut')}</Note>}
      {copyable && (
        <span className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" data-slot="untrusted-url-copy" onClick={() => copy(defanged)}>
            <Copy aria-hidden="true" focusable="false" strokeWidth={2} absoluteStrokeWidth />
            {t('security.url.copy')}
          </Button>
          <span role="status" className="font-body text-caption text-foreground">
            {copyState === 'copied' ? t('security.url.copied') : copyState === 'failed' ? t('security.url.copyFailed') : ''}
          </span>
        </span>
      )}
      {copyable && copyState === 'failed' && (
        // What people copy by hand from above would be a working link. One line, however long it is.
        <Input
          readOnly
          dir="ltr"
          data-slot="untrusted-url-defanged"
          aria-label={t('security.url.defanged')}
          value={defanged}
          // Focus is for the keyboard. A click sets its own caret after that.
          onFocus={(event) => event.currentTarget.select()}
          onClick={(event) => event.currentTarget.select()}
        />
      )}
    </span>
  )
}
