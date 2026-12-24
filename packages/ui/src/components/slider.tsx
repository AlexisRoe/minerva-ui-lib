import { Slider as SliderPrimitive } from '@base-ui/react/slider'
import { type ComponentProps, createContext, type ReactElement, use } from 'react'
import { cn, withClassName } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Slider (shadcn 4.24.1). Changes from shadcn:
 * - Label, value and control are parts, so the number can always be read beside the slider.
 * - The filled part is `foreground`, not `primary`, which is violet on Midnight.
 * - Horizontal only.
 * The ::after box enlarges the thumb's target to 32px, and 44px on a coarse pointer (spec 6.1, rule 5).
 */

/** How many thumbs to draw: one per value. */
const ThumbCount = createContext(1)

/** Every prop of `<div>`, and these. */
export type SliderProps<Value extends number | readonly number[] = number> = Omit<SliderPrimitive.Root.Props<Value>, 'orientation'> & {
  /** The number, when your app decides. An array of two makes a range. Needs `onValueChange`. */
  value?: Value | undefined
  /** Called with the new number, or the new range, at every step while dragging. */
  onValueChange?: SliderPrimitive.Root.Props<Value>['onValueChange']
  /** Called once, when dragging ends. Save here. */
  onValueCommitted?: SliderPrimitive.Root.Props<Value>['onValueCommitted']
  /** The number at first, when the slider keeps track itself. An array of two makes a range. */
  defaultValue?: Value | undefined
  /**
   * The lowest number.
   * @default 0
   */
  min?: number | undefined
  /**
   * The highest number.
   * @default 100
   */
  max?: number | undefined
  /**
   * The distance between two numbers people can choose.
   * @default 1
   */
  step?: number | undefined
  /**
   * How far Page Up and Page Down go.
   * @default 10
   */
  largeStep?: number | undefined
  /** How the number reads, such as a unit. The options of `Intl.NumberFormat`. */
  format?: Intl.NumberFormatOptions | undefined
  /** Names the number when the form is sent. Inside a `Field`, set it there. */
  name?: string | undefined
  /**
   * Switches the slider off. Write the reason beside it.
   * @default false
   */
  disabled?: boolean | undefined
}

/**
 * A number from a range, where the rough position matters more than the exact figure. An array of
 * two values makes a range with two thumbs.
 * @renders `<div>`
 */
export function Slider<Value extends number | readonly number[]>({ className, ...props }: SliderProps<Value>): ReactElement {
  const value = props.value ?? props.defaultValue
  return (
    <ThumbCount value={Array.isArray(value) ? value.length : 1}>
      <SliderPrimitive.Root data-slot="slider" className={withClassName('grid w-full grid-cols-[1fr_auto] gap-x-4 gap-y-1', className)} {...props} />
    </ThumbCount>
  )
}

/** Every prop of `<div>`, and `render`. */
export type SliderLabelProps = ComponentProps<typeof SliderPrimitive.Label>

/**
 * The slider's visible name.
 * @renders `<div>`
 */
export function SliderLabel({ className, ...props }: SliderLabelProps): ReactElement {
  return <SliderPrimitive.Label data-slot="slider-label" className={withClassName('font-body text-label font-light text-foreground', className)} {...props} />
}

/** Every prop of `<output>`, and `render`. */
export type SliderValueProps = ComponentProps<typeof SliderPrimitive.Value>

/**
 * The current number, formatted with the slider's `format`.
 * @renders `<output>`
 */
export function SliderValue({ className, ...props }: SliderValueProps): ReactElement {
  return (
    <SliderPrimitive.Value
      data-slot="slider-value"
      className={withClassName('col-start-2 text-right font-interface text-label tabular-nums text-foreground', className)}
      {...props}
    />
  )
}

/** Every prop of `<div>`, and these. */
export type SliderControlProps = Omit<ComponentProps<typeof SliderPrimitive.Control>, 'children'> & {
  /** Names each thumb of a range for screen readers. Gets the position of the thumb: 0 or 1. */
  getAriaLabel?: ComponentProps<typeof SliderPrimitive.Thumb>['getAriaLabel']
  /** Puts the value of a thumb into words for screen readers, such as "30 days". */
  getAriaValueText?: ComponentProps<typeof SliderPrimitive.Thumb>['getAriaValueText']
}

/**
 * The track and its thumbs, which people drag. With two thumbs, name each one with `getAriaLabel`.
 * @renders `<div>`
 */
export function SliderControl({ className, getAriaLabel, getAriaValueText, ...props }: SliderControlProps): ReactElement {
  const count = use(ThumbCount)
  return (
    <SliderPrimitive.Control
      data-slot="slider-control"
      className={withClassName(
        'col-span-2 flex h-6 cursor-pointer touch-none items-center px-2 select-none data-disabled:cursor-default data-disabled:opacity-50 pointer-coarse:h-11',
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track data-slot="slider-track" className="h-1 w-full rounded-full bg-toggle-track">
        <SliderPrimitive.Indicator data-slot="slider-range" className="rounded-full bg-foreground" />
        {Array.from({ length: count }, (_, index) => index).map((index) => (
          <SliderPrimitive.Thumb
            data-slot="slider-thumb"
            key={index}
            index={index}
            getAriaLabel={getAriaLabel}
            getAriaValueText={getAriaValueText}
            className={cn(
              'size-4 rounded-full border border-foreground bg-card after:absolute after:-inset-2 pointer-coarse:after:-inset-3.5',
              // The focused element is a hidden range input inside the thumb, so the thumb shows its ring.
              'outline-ring has-focus-visible:outline-2 has-focus-visible:outline-offset-2',
            )}
          />
        ))}
      </SliderPrimitive.Track>
    </SliderPrimitive.Control>
  )
}
