import { CircleAlert, Copy } from 'lucide-react'
import { type ComponentProps, type ReactElement, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../components/button.tsx'
import { cn } from '../lib/cn.ts'
import { shorten } from './characters.ts'
import { MarkedText } from './marked-text.tsx'
import { UntrustedText } from './untrusted-text.tsx'
import { analyseUrl, type MixedLabel } from './url.ts'

/** Characters of path, query and fragment kept before they are cut. The host is never cut. */
export const UNTRUSTED_URL_MAX_LENGTH = 200

export type UntrustedUrlProps = Omit<ComponentProps<'span'>, 'children' | 'dangerouslySetInnerHTML' | 'dir'> & {
  /** The address from the untrusted source, exactly as it arrived. */
  url: string
  /**
   * Characters of path, query and fragment to show. The host is always shown in full.
   * @default 200
   */
  maxLength?: number | undefined
  /**
   * Shows a button that copies the address defanged (`hxxps://example[.]com`), so pasting it
   * into a ticket or chat does not make a working link.
   * @default true
   */
  copyable?: boolean | undefined
}

type CopyState = 'idle' | 'copied' | 'failed'

function Note({ children }: { children: string }): ReactElement {
  return (
    <span data-slot="untrusted-url-note" className="flex items-start gap-1.5 font-body text-caption text-foreground">
      <CircleAlert aria-hidden="true" focusable="false" strokeWidth={1.5} absoluteStrokeWidth className="mt-px size-3.5 shrink-0" />
      <span>{children}</span>
    </span>
  )
}

/** "Latin and Cyrillic", in the reader's language, from the platform's own names for scripts. */
function scriptList(labels: readonly MixedLabel[], language: string | undefined): string {
  const codes = [...new Set(labels.flatMap((l) => l.scripts))]
  try {
    const locales = language ? [language, 'en'] : ['en']
    const names = new Intl.DisplayNames(locales, { type: 'script', fallback: 'code' })
    return new Intl.ListFormat(locales, { type: 'conjunction' }).format(codes.map((code) => names.of(code) ?? code))
  } catch {
    // A language tag the platform does not know, such as i18next's "cimode".
    return codes.join(', ')
  }
}

/**
 * Shows an address from a hostile source as text, never as a link (spec 8.2). The host the
 * browser would really visit is emphasised, a non-ASCII host is shown in Punycode, and plain
 * notes say when a host name mixes alphabets (ADR 0018) or hides behind text before `@`. The copy
 * button copies a defanged form.
 *
 * Closed on purpose (spec 6.2): it takes a string, not children.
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
  const { t, i18n } = useTranslation('ui')
  const [copyState, setCopyState] = useState<CopyState>('idle')
  const value = typeof url === 'string' ? url : String(url ?? '')
  const { parts, mixedLabels, punycode, defanged } = analyseUrl(value)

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
      data-mixed-script={mixedLabels.length > 0 || undefined}
      data-punycode={punycode || undefined}
      data-userinfo={parts.userinfo ? '' : undefined}
      className={cn('inline-flex max-w-full flex-col items-start gap-1.5 font-body text-foreground', className)}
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
        <span data-slot="untrusted-url-host" className="font-interface font-medium text-foreground">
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
      {parts.userinfo && <Note>{t('security.url.userinfo', { host: parts.host })}</Note>}
      {mixedLabels.length > 0 && <Note>{t('security.url.mixedScript', { scripts: scriptList(mixedLabels, i18n.language) })}</Note>}
      {punycode && <Note>{t('security.url.punycode')}</Note>}
      {copyable && (
        <span className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" data-slot="untrusted-url-copy" onClick={copy}>
            <Copy aria-hidden="true" focusable="false" strokeWidth={1.5} absoluteStrokeWidth />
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
