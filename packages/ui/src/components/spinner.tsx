import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Spinner (shadcn 4.24.1). Changes from shadcn: the name is hidden
 * text from the `ui` strings inside a status region, not an English label on the icon. Instead of a
 * turning ring, a wave runs across nine squares (ADR 0043). With reduced motion they stand still.
 */

/** When each diagonal joins the wave. Below zero, so the wave is already under way when it appears. */
const delays = ['[animation-delay:-1.2s]', '[animation-delay:-1.08s]', '[animation-delay:-0.96s]', '[animation-delay:-0.84s]', '[animation-delay:-0.72s]']

const squares = [0, 1, 2].flatMap((row) => [0, 1, 2].map((column) => ({ x: column * 6, y: row * 6, delay: delays[row + column] })))

/** Every prop of `<span>`, and these. */
export type SpinnerProps = ComponentProps<'span'> & {
  /**
   * Says what is loading, such as "Loading reports". Only screen readers read it.
   * @default "Loading", from the `ui` strings
   */
  children?: ReactNode
  /**
   * Size, such as `size-6`.
   * @default `size-4`, 16px
   */
  className?: string | undefined
}

/**
 * Shows a short wait without a known end, such as while an email is being released.
 * @renders `<span role="status">`
 */
export function Spinner({ className, children, ...props }: SpinnerProps): ReactElement {
  const { t } = useTranslation('ui')
  return (
    <span data-slot="spinner" role="status" className={cn('relative inline-flex size-4 shrink-0', className)} {...props}>
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" className="size-full">
        {squares.map(({ x, y, delay }) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="4" height="4" className={cn('origin-center animate-wave [transform-box:fill-box]', delay)} />
        ))}
      </svg>
      <span className="sr-only">{children ?? t('spinner.loading')}</span>
    </span>
  )
}
