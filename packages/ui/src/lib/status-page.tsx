import type { LucideIcon } from 'lucide-react'
import type { ReactElement, ReactNode, Ref } from 'react'
import { EmptyState, EmptyStateContent, EmptyStateDescription, EmptyStateHeader, EmptyStateMedia, EmptyStateTitle } from '../components/empty-state.tsx'

/** What a page says when it has nothing else to show. */
export interface StatusPageProps {
  /** Decoration only: the title says it in words. */
  icon: LucideIcon
  /** What happened, as the heading of the page. */
  title: string
  /** What it means, and what to do. */
  description: string
  /** The next step: one button or link. */
  children?: ReactNode
  /** The heading, for moving focus to it. */
  headingRef?: Ref<HTMLHeadingElement> | undefined
}

/** A whole page that says why there is nothing else: the error page and the not-found page. */
export function StatusPage({ icon: Icon, title, description, children, headingRef }: StatusPageProps): ReactElement {
  return (
    <main data-slot="status-page" className="flex min-h-svh flex-col bg-background">
      <EmptyState>
        <EmptyStateHeader>
          <EmptyStateMedia>
            <Icon aria-hidden="true" focusable="false" strokeWidth={1.5} absoluteStrokeWidth />
          </EmptyStateMedia>
          <EmptyStateTitle
            render={(props) => (
              <h1 {...props} ref={headingRef}>
                {title}
              </h1>
            )}
          />
          <EmptyStateDescription>{description}</EmptyStateDescription>
        </EmptyStateHeader>
        <EmptyStateContent>{children}</EmptyStateContent>
      </EmptyState>
    </main>
  )
}
