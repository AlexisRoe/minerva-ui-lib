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

/** A heading and its text. One hidden sentence tells screen readers what is loading. */
export const OnPaper = meta.story({
  name: 'Heading and text',
  globals: { ground: 'paper' },
  render: () => (
    <div aria-busy="true" className="flex w-72 flex-col gap-2.5">
      <Spinner className="sr-only">Loading reports</Spinner>
      <Skeleton className="h-5 w-48" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-full" />
    </div>
  ),
  play: async ({ canvasElement }) => check(canvasElement),
})

/** Rows of a list, with a circle where the avatar will be. Draw about as many rows as will appear. */
export const List = meta.story({
  name: 'List with avatars',
  render: () => (
    <div aria-busy="true" className="flex w-72 flex-col gap-6">
      <Spinner className="sr-only">Loading reports</Spinner>
      {[1, 2, 3].map((row) => (
        <div key={row} className="flex items-center gap-4">
          <Skeleton className="size-8 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-full" />
          </div>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => check(canvasElement),
})

/** When only the content of a card is loading. The card itself is already there, so nothing moves later. */
export const InCard = meta.story({
  name: 'In a card',
  render: () => (
    <Card aria-busy="true" className="w-72">
      <CardContent className="flex flex-col gap-2.5">
        <Spinner className="sr-only">Loading reports</Spinner>
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-24 w-full" />
      </CardContent>
    </Card>
  ),
  play: async ({ canvasElement }) => check(canvasElement),
})

/** The same shapes in a Midnight view. */
export const OnMidnight = OnPaper.extend({ name: 'On Midnight', globals: { ground: 'night' } })

/** All of them together, with the keyboard. */
export const AllOnPaper = meta.story({
  name: 'All on Paper',
  tags: ['test-only'],
  globals: { ground: 'paper' },
  render: () => <Loading />,
  play: async ({ canvasElement }) => check(canvasElement),
})

export const AllOnMidnight = AllOnPaper.extend({ name: 'All on Midnight', globals: { ground: 'night' } })
