import { Alert, AlertAction, AlertDescription, AlertTitle } from 'minerva-ui-lib/components/alert'
import { Button } from 'minerva-ui-lib/components/button'
import { EmptyState, EmptyStateContent, EmptyStateDescription, EmptyStateHeader, EmptyStateMedia, EmptyStateTitle } from 'minerva-ui-lib/components/empty-state'
import { Skeleton } from 'minerva-ui-lib/components/skeleton'
import { Text } from 'minerva-ui-lib/components/text'
import { CircleAlertIcon, InboxIcon } from 'minerva-ui-lib/icons'
import { type ReactNode, useState } from 'react'
import { expect, userEvent } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({ title: 'Patterns/Loading, empty and error', parameters: { layout: 'centered', grounds: ['paper', 'night'] } })

const Frame = ({ children }: { children: ReactNode }) => (
  <div className="flex w-72 flex-col gap-3 rounded-xl bg-card p-6 text-card-foreground shadow-card sm:w-96">{children}</div>
)

/** Blocks where the content will be, and words for a long wait: under reduced motion the blocks stand still. */
const Loading = () => (
  <Frame>
    <Text role="status" size="label">
      Loading your reports
    </Text>
    <div aria-hidden="true" className="flex flex-col gap-3">
      <Skeleton className="h-6 w-2/3" />
      <Skeleton className="h-6" />
      <Skeleton className="h-6" />
    </div>
  </Frame>
)

/** Say what is true and what comes next. "No reports", never "All safe". */
const Empty = () => (
  <Frame>
    <EmptyState>
      <EmptyStateHeader>
        <EmptyStateMedia>
          <InboxIcon size={20} />
        </EmptyStateMedia>
        <EmptyStateTitle render={(props) => <h2 {...props} />}>No reports yet</EmptyStateTitle>
        <EmptyStateDescription>Emails you report in Outlook appear here.</EmptyStateDescription>
      </EmptyStateHeader>
      <EmptyStateContent>
        <Button>Report email</Button>
      </EmptyStateContent>
    </EmptyState>
  </Frame>
)

/** What failed, what still works, and a way on. Never the technical details, and never only a toast. */
function Failed() {
  const [tries, setTries] = useState(0)
  return (
    <Frame>
      <Alert variant="destructive">
        <CircleAlertIcon />
        <AlertTitle>Your reports could not be loaded</AlertTitle>
        <AlertDescription>They are safe on the server. Try again in a minute.</AlertDescription>
        <AlertAction>
          <Button variant="secondary" onClick={() => setTries(tries + 1)}>
            Try again
          </Button>
        </AlertAction>
      </Alert>
      <Text role="status" size="label">
        {tries > 0 ? 'Still no answer from the server.' : ''}
      </Text>
    </Frame>
  )
}

export const LoadingOnPaper = meta.story({ name: 'Loading on Paper', globals: { ground: 'paper' }, render: () => <Loading /> })
export const LoadingOnMidnight = meta.story({ name: 'Loading on Midnight', globals: { ground: 'night' }, render: () => <Loading /> })
export const EmptyOnPaper = meta.story({ name: 'Empty on Paper', globals: { ground: 'paper' }, render: () => <Empty /> })
export const EmptyOnMidnight = meta.story({ name: 'Empty on Midnight', globals: { ground: 'night' }, render: () => <Empty /> })
export const ErrorOnPaper = meta.story({
  name: 'Error on Paper',
  globals: { ground: 'paper' },
  render: () => <Failed />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('alert')).toHaveTextContent('Your reports could not be loaded')
    await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
    await expect(canvas.getByRole('status')).toHaveTextContent('Still no answer from the server.')
  },
})
export const ErrorOnMidnight = meta.story({ name: 'Error on Midnight', globals: { ground: 'night' }, render: () => <Failed /> })
