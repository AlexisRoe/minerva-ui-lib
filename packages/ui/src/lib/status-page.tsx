import type { ReactElement, ReactNode, Ref } from 'react'
import { EmptyState, EmptyStateContent, EmptyStateDescription, EmptyStateHeader, EmptyStateTitle } from '../components/empty-state.tsx'

export interface StatusPageProps {
  title: string
  description: string
  /** The next step: one button or link. */
  children?: ReactNode
  headingRef?: Ref<HTMLHeadingElement> | undefined
}

/** A whole page that says why there is nothing else: the error page and the not-found page. */
export function StatusPage({ title, description, children, headingRef }: StatusPageProps): ReactElement {
  return (
    <main data-slot="status-page" className="flex min-h-svh flex-col bg-background">
      <EmptyState>
        <EmptyStateHeader>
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
