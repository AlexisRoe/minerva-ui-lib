import { Copy } from 'lucide-react'
import { type ReactElement, type ReactNode, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useCopyToClipboard } from '../hooks/use-copy-to-clipboard.ts'
import { useTimeout } from '../hooks/use-timeout.ts'
import { cn } from '../lib/cn.ts'
import { Button, type ButtonProps, type ButtonVariant } from './button.tsx'
import { IconButton } from './icon-button.tsx'

/*
 * shadcn has no copy button; its sites swap the icon for a check mark, which nobody hears. Here a
 * status region says it. The longest message stands invisibly in its place from the start, so
 * nothing moves when one appears.
 */

/** How long "Copied." stays, in milliseconds. */
const COPIED_FOR = 5000

/** Every prop of `Button`, and these. */
export type CopyButtonProps = {
  /**
   * Shows only the icon, where the value stands right beside it. Then `aria-label` is required.
   * @default false
   */
  iconOnly?: boolean | undefined
  /**
   * The text to copy, exactly as given. A function is asked when somebody presses, for a text that is
   * costly to put together. Never an address from an email: `UntrustedUrl` copies that safely.
   */
  value: string | (() => string)
  /** Called each time the text was copied. Not needed for the message, which appears by itself. */
  onCopied?: (() => void) | undefined
  /**
   * How much the button stands out, as in `Button`. With `iconOnly` it is `ghost`, unless you say otherwise.
   * @default 'secondary'
   */
  variant?: ButtonVariant | undefined
  /** Layout only, such as `mt-4`. Goes to the box around the button and its message. */
  className?: string | undefined
} & (
  | {
      iconOnly?: false | undefined
      /** Says what is copied, in words of your own: "Copy key". Never text from outside. */
      children: ReactNode
      'aria-label'?: string | undefined
      /** The ids of the texts that name the button, instead of `children`. Not with `iconOnly`. */
      'aria-labelledby'?: string | undefined
    }
  | {
      iconOnly: true
      children?: undefined
      /** Says what is copied, such as "Copy case number". Required with `iconOnly`. */
      'aria-label': string
      'aria-labelledby'?: undefined
    }
) &
  Omit<ButtonProps, 'aria-label' | 'aria-labelledby' | 'children' | 'className' | 'value' | 'variant'>

/**
 * Copies a text, and says beside the button whether it worked. The text must also stand on the page,
 * because a browser may refuse, and people then copy it by hand.
 * @renders `<div>` with a `<button>` and a status region
 */
export function CopyButton({
  value,
  onCopied,
  onClick,
  iconOnly = false,
  variant,
  className,
  children,
  'aria-label': label,
  'aria-labelledby': labelledBy,
  ...props
}: CopyButtonProps): ReactElement {
  const { t } = useTranslation('ui')
  const [state, copy] = useCopyToClipboard()
  // What the hook cannot know: the message had its time, or there was no text to copy.
  const [instead, setInstead] = useState<'idle' | 'failed'>()
  useTimeout(() => setInstead('idle'), state === 'copied' ? COPIED_FOR : null)
  const shown = instead ?? state

  const press: ButtonProps['onClick'] = (event) => {
    onClick?.(event)
    if (event.defaultPrevented) return
    let text: string
    try {
      text = typeof value === 'function' ? value() : value
    } catch (error) {
      setInstead('failed')
      throw error
    }
    setInstead(undefined)
    void copy(text).then((result) => {
      if (result === 'copied') onCopied?.()
    })
  }

  const icon = <Copy aria-hidden="true" focusable="false" strokeWidth={2} absoluteStrokeWidth />
  return (
    <div data-slot="copy-button" className={cn('flex max-w-full items-start gap-2.5 print:hidden', className)}>
      {iconOnly ? (
        <IconButton {...props} aria-label={label as string} variant={variant ?? 'ghost'} onClick={press}>
          {icon}
        </IconButton>
      ) : (
        <Button {...props} aria-label={label} aria-labelledby={labelledBy} variant={variant ?? 'secondary'} onClick={press}>
          {icon}
          {children}
        </Button>
      )}
      <div
        data-room={t('copyButton.failed')}
        className="grid min-w-0 flex-1 py-2 font-body text-label font-normal text-foreground *:[grid-area:1/1] before:invisible before:content-[attr(data-room)] before:[grid-area:1/1] pointer-coarse:py-3"
      >
        <span role="status">{shown === 'copied' ? t('copyButton.copied') : shown === 'failed' ? t('copyButton.failed') : ''}</span>
      </div>
    </div>
  )
}
