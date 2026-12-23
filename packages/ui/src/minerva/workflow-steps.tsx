import { useRender } from '@base-ui/react/use-render'
import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { cn } from '../lib/cn.ts'

/* After the owner's screenshot (OPEN-QUESTIONS P6-15). The line between two steps is decoration: the list says the order. */

export type WorkflowStepsProps = ComponentProps<'ol'>

/** What happens, in order: a trigger, then what follows from it. */
export function WorkflowSteps({ className, ...props }: WorkflowStepsProps): ReactElement {
  return <ol data-slot="workflow-steps" className={cn('flex min-w-0 list-none flex-col', className)} {...props} />
}

export type WorkflowStepProps = ComponentProps<'li'>

/** One step, a white card. A line joins it to the step before. */
export function WorkflowStep({ className, children, ...props }: WorkflowStepProps): ReactElement {
  return (
    <li data-slot="workflow-step" className="group/step flex min-w-0 flex-col items-center" {...props}>
      <span aria-hidden="true" className="h-5 w-px bg-foreground group-first/step:hidden" />
      <div
        data-slot="workflow-step-card"
        className={cn(
          'w-full min-w-0 rounded-xl bg-card text-card-foreground shadow-card ring-1 ring-border',
          '[--secondary:var(--secondary-on-card)] [--secondary-fill:var(--secondary-fill-on-card)]',
          className,
        )}
      >
        {children}
      </div>
    </li>
  )
}

export type WorkflowStepHeaderProps = ComponentProps<'div'> & {
  /** 16px, on a dark tile. */
  icon: ReactNode
}

/** The icon, the title, and a Badge with the state, if there is one. */
export function WorkflowStepHeader({ icon, className, children, ...props }: WorkflowStepHeaderProps): ReactElement {
  return (
    <div data-slot="workflow-step-header" className={cn('flex flex-wrap items-center gap-3 border-border p-3 not-last:border-b', className)} {...props}>
      <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-md bg-foreground text-background">
        {icon}
      </span>
      {children}
    </div>
  )
}

export type WorkflowStepTitleProps = useRender.ComponentProps<'div'>

/** What happens. Make it a heading of the right level: `render={(props) => <h3 {...props} />}`. */
export function WorkflowStepTitle({ className, render, ref, ...props }: WorkflowStepTitleProps): ReactElement | null {
  const titleProps = { 'data-slot': 'workflow-step-title', ...props, className: cn('min-w-0 flex-1 font-body text-label font-light wrap-anywhere', className) }
  return useRender({ defaultTagName: 'div', render, ref, props: titleProps })
}

export type WorkflowStepContentProps = ComponentProps<'div'>

/** The details of the step. */
export function WorkflowStepContent({ className, ...props }: WorkflowStepContentProps): ReactElement {
  return <div data-slot="workflow-step-content" className={cn('p-3 font-body text-label font-light wrap-anywhere', className)} {...props} />
}
