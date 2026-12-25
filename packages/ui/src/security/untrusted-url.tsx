import { Copy } from 'lucide-react'
import { type ComponentProps, type ReactElement, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../components/button.tsx'
import { cn } from '../lib/cn.ts'
import { shorten } from './characters.ts'
import { MarkedText } from './marked-text.tsx'
import { Note } from './note.tsx'
import { UntrustedText } from './untrusted-text.tsx'
import { analyseUrl } from './url.ts'

/** Characters of path, query and fragment kept before they are cut. The host is never cut. */
export const UNTRUSTED_URL_MAX_LENGTH = 200

/** Every prop of `<span>`, except `children`, `dangerouslySetInnerHTML` and `dir`, and these. */
export type UntrustedUrlProps = Omit<ComponentProps<'span'>, 'children' | 'dangerouslySetInnerHTML' | 'dir'> & {
  /** The address from the untrusted source, exactly as it arrived. */
  url: string
  /**
   * How many characters of path, query and fragment to show. The host is never cut.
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

/** How the last copy went, for the words in the status region. */
type CopyState = 'idle' | 'copied' | 'failed'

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
  const [copyState, setCopyState] = useState<CopyState>('idle')
  const value = typeof url === 'string' ? url : String(url ?? '')
  const { parts, punycode, hiddenLeftOut, defanged } = analyseUrl(value)

  // Not an address with a host, such as `javascript:alert(1)`: shown as untrusted text, no button.
  if (!parts || defanged === undefined) {
    return <UntrustedText data-slot="untrusted-url" text={value} maxLength={maxLength} className={cn('font-body text-foreground', className)} {...rest} />
  }

  const restShort = shorten(parts.rest, maxLength)
  const copy = (): void => {
    const clipboard = typeof navigator === 'undefined' ? undefined : navigator.clipboard
    if (!clipboard) {
      setCopyState('failed')
      return
    }
    clipboard.writeText(defanged).then(
      () => setCopyState('copied'),
      () => setCopyState('failed'),
    )
  }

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
            <MarkedText text={parts.userinfo} />@
          </span>
        )}
        <span data-slot="untrusted-url-host" className="font-body font-bold text-foreground">
          {parts.host}
        </span>
        {parts.port && <span className="text-muted-foreground">:{parts.port}</span>}
        {parts.rest && (
          <span className="text-muted-foreground">
            <MarkedText text={restShort.text} />
            {restShort.truncated && <span aria-hidden="true">…</span>}
          </span>
        )}
      </bdi>
      {restShort.truncated && (
        <span data-slot="untrusted-text-truncated" className="font-body text-caption text-muted-foreground">
          {t('security.truncated', { shown: restShort.shown, total: restShort.total })}
        </span>
      )}
      {punycode && <Note slot="untrusted-url-note">{t('security.url.punycode')}</Note>}
      {hiddenLeftOut && <Note slot="untrusted-url-note">{t('security.url.hiddenLeftOut')}</Note>}
      {copyable && (
        <span className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" data-slot="untrusted-url-copy" onClick={copy}>
            <Copy aria-hidden="true" focusable="false" strokeWidth={2} absoluteStrokeWidth />
            {t('security.url.copy')}
          </Button>
          <span role="status" className="font-body text-caption text-foreground">
            {copyState === 'copied' ? t('security.url.copied') : copyState === 'failed' ? t('security.url.copyFailed') : ''}
          </span>
        </span>
      )}
    </span>
  )
}
