import { Card, CardContent } from 'minerva-ui-lib/components/card'
import { Skeleton } from 'minerva-ui-lib/components/skeleton'
import { Spinner } from 'minerva-ui-lib/components/spinner'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Skeleton',
  component: Skeleton,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function Lines() {
  return (
    <div className="flex items-center gap-4">
      <Skeleton className="size-10 rounded-full" />
      <div className="flex flex-1 flex-col gap-2.5">
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-full" />
      </div>
    </div>
  )
}

/** On the ground and on a card, where it needs to be seen as well. */
function Loading() {
  return (
    <div aria-busy="true" className="flex w-72 flex-col gap-6">
      <Spinner className="sr-only">Loading reports</Spinner>
      <Lines />
      <Card>
        <CardContent>
          <Lines />
        </CardContent>
      </Card>
    </div>
  )
}

/** Screen readers hear one sentence and none of the shapes. */
async function check(canvasElement: HTMLElement): Promise<void> {
  await expect(within(canvasElement).getByRole('status')).toHaveTextContent('Loading reports')
  for (const shape of canvasElement.querySelectorAll('[data-slot=skeleton]')) {
    await expect(shape).toHaveAttribute('aria-hidden', 'true')
    await expect(shape.getBoundingClientRect().height).toBeGreaterThan(0)
  }
}

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => <Loading />,
  play: async ({ canvasElement }) => check(canvasElement),
})

export const OnMidnight = meta.story({
  name: 'On Midnight',
  globals: { ground: 'night' },
  render: () => <Loading />,
  play: async ({ canvasElement }) => check(canvasElement),
})
