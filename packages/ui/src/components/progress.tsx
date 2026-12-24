import { Progress as ProgressPrimitive } from '@base-ui/react/progress'
import type { ComponentProps, ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { withClassName } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Progress (shadcn 4.24.1). Changes from shadcn:
 * - The filled part is `foreground`, not `primary`, which is violet on Midnight (as in Slider).
 * - The track is as dark as Switch's, because a paler one can hardly be seen on a card.
 * - Without a value, screen readers hear the `ui` string, not Base UI's English one, and the bar
 *   pulses. Under reduced motion it stands still at half strength, so it never looks finished.
 */

/** Every prop of `<div>`, and these. */
export type ProgressProps = ComponentProps<typeof ProgressPrimitive.Root> & {
  /** How far it has come, from `min` to `max`. `null` while nobody knows. */
  value: number | null
  /**
   * Where the bar is empty.
   * @default 0
   */
  min?: number | undefined
  /**
   * Where the bar is full, such as the number of steps.
   * @default 100
   */
  max?: number | undefined
  /** How the number reads. The options of `Intl.NumberFormat`. Left out, it is a percentage. */
  format?: Intl.NumberFormatOptions | undefined
  /**
   * The language the number is written in.
   * @default the app's language
   */
  locale?: Intl.LocalesArgument | undefined
  /** Puts the value into words for screen readers, such as "3 of 5 lessons". */
  getAriaValueText?: ComponentProps<typeof ProgressPrimitive.Root>['getAriaValueText']
}

/**
 * Shows how far something has come that takes more than a few seconds, such as a file being checked.
 * @renders `<div role="progressbar">` and the track
 */
export function Progress({ className, children, getAriaValueText, locale, ...props }: ProgressProps): ReactElement {
  const { t, i18n } = useTranslation('ui')
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      locale={locale ?? i18n.language}
      getAriaValueText={getAriaValueText ?? ((formatted, value) => (value === null ? t('progress.unknown') : formatted))}
      className={withClassName('flex w-full flex-wrap gap-x-4 gap-y-2 font-body text-label font-light text-foreground', className)}
      {...props}
    >
      {children}
      <ProgressPrimitive.Track data-slot="progress-track" className="h-1 w-full overflow-hidden rounded-full bg-toggle-track">
        <ProgressPrimitive.Indicator
          data-slot="progress-indicator"
          className="h-full rounded-full bg-foreground transition-[width] duration-200 data-indeterminate:w-full data-indeterminate:animate-pulse motion-reduce:data-indeterminate:opacity-50"
        />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  )
}

/** Every prop of `<span>`, and `render`. */
export type ProgressLabelProps = ComponentProps<typeof ProgressPrimitive.Label>

/**
 * Names the bar. Without it, set `aria-label` on `Progress`.
 * @renders `<span>`
 */
export function ProgressLabel({ className, ...props }: ProgressLabelProps): ReactElement {
  return <ProgressPrimitive.Label data-slot="progress-label" className={withClassName('', className)} {...props} />
}

/** Every prop of `<span>`, and this one. */
export type ProgressValueProps = ComponentProps<typeof ProgressPrimitive.Value> & {
  /** A function that writes the number yourself, such as "3 of 5". Left out, it follows `format`. */
  children?: ComponentProps<typeof ProgressPrimitive.Value>['children']
}

/**
 * The number, formatted with the `format` of `Progress`. Empty while nobody knows the value.
 * @renders `<span>`
 */
export function ProgressValue({ className, children, ...props }: ProgressValueProps): ReactElement {
  return (
    <ProgressPrimitive.Value data-slot="progress-value" className={withClassName('ml-auto font-interface tabular-nums', className)} {...props}>
      {children ?? ((formatted, value) => (value === null ? null : formatted))}
    </ProgressPrimitive.Value>
  )
}
