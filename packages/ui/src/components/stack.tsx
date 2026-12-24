import { useRender } from '@base-ui/react/use-render'
import type { ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * shadcn has no Stack; it uses flex classes. This one only knows the gaps of the spacing
 * scale, under their names there. Everything else about the layout is `className`.
 */

/** The spaces of the design, from 4px to 48px. */
export type StackGap = 'xs' | 'sm' | 'default' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl'

const gaps: Record<StackGap, string> = {
  xs: 'gap-1',
  sm: 'gap-2',
  default: 'gap-2.5',
  md: 'gap-3',
  lg: 'gap-4',
  xl: 'gap-5',
  '2xl': 'gap-6',
  '3xl': 'gap-8',
  '4xl': 'gap-12',
}

/** Every prop of `<div>`, and these. */
export type StackProps = useRender.ComponentProps<'div'> & {
  /**
   * `column` puts things under each other. `row` puts them side by side, centred, and wraps when there
   * is no room.
   * @default 'column'
   */
  direction?: 'column' | 'row' | undefined
  /**
   * The space between them, from `xs` (4px) to `4xl` (48px). Less inside a group than around it.
   * @default 'default'
   */
  gap?: StackGap | undefined
  /** Renders another element, such as `<ul>`. */
  render?: useRender.ComponentProps<'div'>['render']
}

/**
 * Things under each other or side by side, with an even gap from the design.
 * @renders `<div>`
 */
export function Stack({ className, direction = 'column', gap = 'default', render, ref, ...props }: StackProps): ReactElement | null {
  const stackProps = {
    'data-slot': 'stack',
    'data-direction': direction,
    ...props,
    className: cn('flex', direction === 'row' ? 'flex-row flex-wrap items-center' : 'flex-col', gaps[gap], className),
  }
  return useRender({ defaultTagName: 'div', render, ref, props: stackProps })
}
