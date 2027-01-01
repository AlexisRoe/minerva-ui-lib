import { Search, X } from 'lucide-react'
import { type ReactElement, type Ref, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn.ts'
import { Input, type InputProps } from './input.tsx'

/*
 * shadcn has no search field, so this wraps Input: a magnifier in front, and a button that empties
 * it. The browser's own clear button is hidden, because it has no name and no keyboard access.
 */

/** Every prop of `Input`, and these. */
export type SearchFieldProps = Omit<InputProps, 'type' | 'value' | 'defaultValue' | 'onValueChange' | 'className' | 'ref'> & {
  /** The search text, when your app decides. Needs `onValueChange`. */
  value?: string | undefined
  /**
   * The search text at first, when the field keeps track itself.
   * @default ''
   */
  defaultValue?: string | undefined
  /** Called with the new text on every change, and with an empty string when it is cleared. Chinese characters arrive once they are chosen, not as the sounds people type for them. */
  onValueChange?: ((value: string) => void) | undefined
  /** Layout only, such as `max-w-xs`. Goes to the outer box. */
  className?: string | undefined
  /** A ref to the outer box, not to the input. */
  ref?: Ref<HTMLDivElement> | undefined
}

/**
 * Filters what is on the page, such as the quarantine list. Give it a name: a `FieldLabel`, or
 * `aria-label` in a toolbar.
 * @renders `<div>` with the input and a clear button
 */
export function SearchField({
  className,
  ref,
  value,
  defaultValue = '',
  onValueChange,
  onCompositionStart,
  onCompositionEnd,
  ...props
}: SearchFieldProps): ReactElement {
  const { t } = useTranslation('ui')
  const input = useRef<HTMLInputElement>(null)
  const [own, setOwn] = useState(defaultValue)
  const text = value ?? own
  // What an input method shows while people choose the characters. The ref is for events before the next render.
  const [sounds, setSounds] = useState<string>()
  const composing = useRef(false)
  const change = (next: string): void => {
    setOwn(next)
    onValueChange?.(next)
  }
  return (
    <div ref={ref} data-slot="search-field" className={cn('relative w-full', className)}>
      <Search
        aria-hidden="true"
        focusable="false"
        strokeWidth={2}
        absoluteStrokeWidth
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        {...props}
        ref={input}
        type="search"
        value={sounds ?? text}
        onValueChange={(next) => (composing.current ? setSounds(next) : change(next))}
        onCompositionStart={(event) => {
          onCompositionStart?.(event)
          // Keyboards on Android compose every word, in every language. There the search follows each letter.
          if (/android/i.test(navigator.userAgent)) return
          composing.current = true
          setSounds(event.currentTarget.value)
        }}
        onCompositionEnd={(event) => {
          onCompositionEnd?.(event)
          if (!composing.current) return
          composing.current = false
          setSounds(undefined)
          if (event.currentTarget.value !== text) change(event.currentTarget.value)
        }}
        className="pr-10 pl-9 pointer-coarse:pr-12 [&::-webkit-search-cancel-button]:appearance-none"
      />
      {text !== '' && !props.disabled && !props.readOnly ? (
        <button
          type="button"
          data-slot="search-field-clear"
          aria-label={t('searchField.clear')}
          onClick={() => {
            change('')
            // The button disappears, so focus goes back to the text.
            input.current?.focus()
          }}
          className="absolute top-1/2 right-1 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground pointer-coarse:right-0 pointer-coarse:size-11"
        >
          <X aria-hidden="true" focusable="false" strokeWidth={2} absoluteStrokeWidth className="size-4" />
        </button>
      ) : null}
    </div>
  )
}
