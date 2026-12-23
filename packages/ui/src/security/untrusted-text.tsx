import type { ComponentProps, ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn.ts'
import { shorten } from './characters.ts'
import { MarkedText } from './marked-text.tsx'

/** Characters kept before the text is cut. A behaviour default, not a design value (OPEN-QUESTIONS P3-2). */
export const UNTRUSTED_TEXT_MAX_LENGTH = 300

export type UntrustedTextProps = Omit<ComponentProps<'span'>, 'children' | 'dangerouslySetInnerHTML' | 'dir'> & {
  /** The untrusted string: a subject, a sender name, a file name. Shown as text, never as markup. */
  text: string
  /**
   * Characters to show, counted as a reader would. Longer text is cut and says so.
   * @default 300
   */
  maxLength?: number | undefined
}

/**
 * Shows a string from a hostile source, such as a reported email, as plain text (spec 8.2).
 * Control, zero-width and bidirectional characters become labelled markers, so `invoice‮fdp.exe`
 * cannot pose as `invoiceexe.pdf`. The text sits in `<bdi>`, so its direction cannot reorder the
 * interface around it. Long text is cut and the component says so.
 *
 * Closed on purpose (spec 6.2): it takes a string, not children.
 */
export function UntrustedText(props: UntrustedTextProps): ReactElement {
  // Removed at runtime as well as in the type, for callers that bypass TypeScript.
  const {
    text,
    maxLength = UNTRUSTED_TEXT_MAX_LENGTH,
    className,
    children: _children,
    dangerouslySetInnerHTML: _html,
    dir: _dir,
    ...rest
  } = props as UntrustedTextProps & Pick<ComponentProps<'span'>, 'children' | 'dangerouslySetInnerHTML' | 'dir'>
  const { t } = useTranslation('ui')
  const value = typeof text === 'string' ? text : String(text ?? '')
  const short = shorten(value, maxLength)
  return (
    <span data-slot="untrusted-text" data-truncated={short.truncated || undefined} className={cn('break-words', className)} {...rest}>
      <bdi>
        <MarkedText text={short.text} />
      </bdi>
      {short.truncated && (
        <>
          <span aria-hidden="true">…</span>{' '}
          <span data-slot="untrusted-text-truncated" className="font-body text-caption text-muted-foreground">
            {t('security.truncated', { shown: short.shown, total: short.total })}
          </span>
        </>
      )}
    </span>
  )
}
