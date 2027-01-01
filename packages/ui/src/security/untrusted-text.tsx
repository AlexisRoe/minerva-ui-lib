import type { ComponentProps, ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn.ts'
import { directionOf, shorten } from './characters.ts'
import { MarkedText } from './marked-text.tsx'

/** Characters kept before the text is cut. A behaviour default, not a design value. */
export const UNTRUSTED_TEXT_MAX_LENGTH = 300

/** Every prop of `<span>`, except `children`, `dangerouslySetInnerHTML` and `dir`, and these. */
export type UntrustedTextProps = Omit<ComponentProps<'span'>, 'children' | 'dangerouslySetInnerHTML' | 'dir'> & {
  /** The untrusted string: a subject, a sender name, a file name. Shown as text, never as markup. */
  text: string
  /**
   * How many characters to show, counted as a reader would: an emoji or an accented letter is one.
   * Longer text is cut and says so.
   * @default 300
   */
  maxLength?: number | undefined
  /** Layout and type size, such as `text-label`. */
  className?: string | undefined
}

/* Spec 8.2. Closed on purpose (spec 6.2): it takes a string, not children. */

/**
 * Shows a string from a hostile source, such as the subject or a file name of a reported email. It
 * stays text, and nothing hidden in it can disguise what it says or disturb the page around it.
 * @renders `<span>`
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
    <span
      data-slot="untrusted-text"
      data-truncated={short.truncated || undefined}
      dir={directionOf(short.text)}
      className={cn('tracking-normal break-words normal-case', className)}
      {...rest}
    >
      <bdi>
        <MarkedText text={short.text} />
      </bdi>
      {short.truncated && (
        <>
          <span aria-hidden="true">…</span> {/* Our words, in the language of the page, inside a text that may run the other way. */}
          <span dir="auto" data-slot="untrusted-text-truncated" className="font-body text-caption text-muted-foreground">
            {t('security.truncated', { shown: short.shown, total: short.total })}
          </span>
        </>
      )}
    </span>
  )
}
