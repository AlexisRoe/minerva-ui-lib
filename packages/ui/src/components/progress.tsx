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

export type ProgressProps = ComponentProps<typeof ProgressPrimitive.Root>

/** How far something has come. `value` is `null` while nobody knows. The track comes after the children. */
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

export type ProgressLabelProps = ComponentProps<typeof ProgressPrimitive.Label>

/** The visible name. Without it, set `aria-label` on Progress. */
export function ProgressLabel({ className, ...props }: ProgressLabelProps): ReactElement {
  return <ProgressPrimitive.Label data-slot="progress-label" className={withClassName('', className)} {...props} />
}

export type ProgressValueProps = ComponentProps<typeof ProgressPrimitive.Value>

/** The number, formatted with Progress's `format`. Empty while the value is unknown. */
export function ProgressValue({ className, children, ...props }: ProgressValueProps): ReactElement {
  return (
    <ProgressPrimitive.Value data-slot="progress-value" className={withClassName('ml-auto font-interface tabular-nums', className)} {...props}>
      {children ?? ((formatted, value) => (value === null ? null : formatted))}
    </ProgressPrimitive.Value>
  )
}
