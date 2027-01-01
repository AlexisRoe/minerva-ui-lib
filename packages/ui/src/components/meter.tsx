import { Meter as MeterPrimitive } from '@base-ui/react/meter'
import type { ComponentProps, ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { withClassName } from '../lib/cn.ts'
import { localeOf } from '../lib/locale.ts'

/*
 * shadcn has no Meter. Built on Base UI's, and drawn like Progress, because both show a part of a
 * whole. Differences from Progress:
 * - The role is `meter`: a value that was measured, not a task that runs. Nothing moves.
 * - `segments` draws steps, for a rating.
 * - The track is made of `<span>`, so with `render={<span />}` it may stand inside a button.
 * - Forced colours remove backgrounds, so there the filled part is solid and the rest an outline.
 */

const track = 'h-2 min-w-0 flex-1 overflow-hidden bg-toggle-track forced-colors:border forced-colors:border-[CanvasText]'
const filled = 'block h-full bg-foreground forced-colors:bg-[CanvasText]'

/** Every prop of `<div>`, and these. */
export type MeterProps = ComponentProps<typeof MeterPrimitive.Root> & {
  /** What was measured, from `min` to `max`. A value outside is drawn and read as the nearest end. */
  value: number
  /**
   * The lowest value there is.
   * @default 0
   */
  min?: number | undefined
  /**
   * The highest value there is, such as the best rating.
   * @default 100
   */
  max?: number | undefined
  /** Draws this many equal steps instead of one bar, for a rating such as 3 of 5. Usually the same number as `max`. */
  segments?: number | undefined
  /** How the number reads. The options of `Intl.NumberFormat`. Left out, it is a percentage. */
  format?: Intl.NumberFormatOptions | undefined
  /**
   * The language the number is written in.
   * @default the app's language
   */
  locale?: Intl.LocalesArgument | undefined
  /** Puts the value into words for screen readers, such as "3 of 5". */
  getAriaValueText?: ComponentProps<typeof MeterPrimitive.Root>['getAriaValueText']
  /** Renders another element. Use `<span />` inside a button or a paragraph, where a `<div>` is not allowed. */
  render?: ComponentProps<typeof MeterPrimitive.Root>['render']
}

/** How many of the steps are full, with a part of a step for a value in between. */
function fullSteps(value: number, min: number, max: number, steps: number): number {
  const share = (value - min) / (max - min)
  return Number.isNaN(share) ? 0 : Math.min(Math.max(share, 0), 1) * steps
}

/**
 * Shows a measured value on a fixed scale, such as how strongly something protects.
 * @renders `<div role="meter">` and the track
 */
export function Meter({ className, children, value, min = 0, max = 100, segments, locale, ...props }: MeterProps): ReactElement {
  const { i18n } = useTranslation('ui')
  const steps = segments === undefined || !(segments >= 1) ? undefined : Math.floor(segments)
  const full = steps === undefined ? 0 : fullSteps(value, min, max, steps)
  return (
    <MeterPrimitive.Root
      data-slot="meter"
      value={value}
      min={min}
      max={max}
      locale={locale ?? localeOf(i18n.language)}
      className={withClassName('flex w-full flex-wrap gap-x-4 gap-y-2 font-body text-label font-normal text-foreground', className)}
      {...props}
    >
      {children}
      <span data-slot="meter-track" className="flex w-full gap-1">
        {steps === undefined ? (
          <MeterPrimitive.Track render={<span />} className={track}>
            <MeterPrimitive.Indicator render={<span />} data-slot="meter-indicator" className={filled} />
          </MeterPrimitive.Track>
        ) : (
          Array.from({ length: steps }, (_, step) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: the steps have no other identity and never change places.
            <span key={step} data-slot="meter-segment" className={track}>
              <span data-slot="meter-indicator" className={filled} style={{ width: `${Math.min(Math.max(full - step, 0), 1) * 100}%` }} />
            </span>
          ))
        )}
      </span>
    </MeterPrimitive.Root>
  )
}

/** Every prop of `<span>`, and `render`. */
export type MeterLabelProps = ComponentProps<typeof MeterPrimitive.Label>

/**
 * Names the meter. Without it, set `aria-label` on `Meter`.
 * @renders `<span>`
 */
export function MeterLabel({ className, ...props }: MeterLabelProps): ReactElement {
  return <MeterPrimitive.Label data-slot="meter-label" className={withClassName('', className)} {...props} />
}

/** Every prop of `<span>`, and this one. */
export type MeterValueProps = ComponentProps<typeof MeterPrimitive.Value> & {
  /** A function that writes the number yourself, such as "3 of 5". Left out, it follows `format`. */
  children?: ComponentProps<typeof MeterPrimitive.Value>['children']
}

/**
 * The number, formatted with the `format` of `Meter`.
 * @renders `<span>`
 */
export function MeterValue({ className, ...props }: MeterValueProps): ReactElement {
  return <MeterPrimitive.Value data-slot="meter-value" className={withClassName('ml-auto font-body tabular-nums', className)} {...props} />
}
