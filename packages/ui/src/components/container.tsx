import { useRender } from '@base-ui/react/use-render'
import type { ReactElement } from 'react'
import { cn } from '../lib/cn.ts'

/*
 * shadcn has no Container. The column is at most 1280px wide, so that wide tables fit. The sides are 16px, and 24px from 640px.
 */

export type ContainerProps = useRender.ComponentProps<'div'>

/** The centred content column of a page. */
export function Container({ className, render, ref, ...props }: ContainerProps): ReactElement | null {
  return useRender({
    defaultTagName: 'div',
    render,
    ref,
    props: { 'data-slot': 'container', ...props, className: cn('mx-auto w-full max-w-7xl px-4 sm:px-6', className) },
  })
}
