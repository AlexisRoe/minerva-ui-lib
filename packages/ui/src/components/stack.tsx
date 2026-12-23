import { useRender } from '@base-ui/react/use-render'
import type { ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * shadcn has no Stack; it uses flex classes. This one only knows the gaps of DESIGN.md's spacing
 * scale, under their names there. Everything else about the layout is `className`.
 */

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

export type StackProps = useRender.ComponentProps<'div'> & {
  /**
   * `column` puts things under each other. `row` puts them side by side, centred, and wraps.
   * @default 'column'
   */
  direction?: 'column' | 'row' | undefined
  /**
   * The space between them: xs 4px, sm 8px, default 10px, md 12px, lg 16px, xl 20px, 2xl 24px, 3xl 32px, 4xl 48px.
   * @default 'default'
   */
  gap?: StackGap | undefined
}

/** Things under each other or side by side, with an even gap from the design. */
export function Stack({ className, direction = 'column', gap = 'default', render, ref, ...props }: StackProps): ReactElement | null {
  const stackProps = {
    'data-slot': 'stack',
    'data-direction': direction,
    ...props,
    className: cn('flex', direction === 'row' ? 'flex-row flex-wrap items-center' : 'flex-col', gaps[gap], className),
  }
  return useRender({ defaultTagName: 'div', render, ref, props: stackProps })
}
