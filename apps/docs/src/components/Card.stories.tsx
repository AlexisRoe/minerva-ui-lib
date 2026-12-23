import { Button } from 'minerva-ui-lib/components/button'
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from 'minerva-ui-lib/components/card'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Card',
  component: Card,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function Summary({ size }: { size?: 'default' | 'sm' }) {
  return (
    <Card size={size} className="w-72 sm:w-96">
      <CardHeader>
        <CardTitle render={(props) => <h2 {...props} />}>Weekly summary</CardTitle>
        <CardDescription>Sent every Monday.</CardDescription>
        <CardAction>
          <Button variant="ghost">Edit</Button>
        </CardAction>
      </CardHeader>
      <CardContent>The team reported 12 emails last week. Three were suspicious.</CardContent>
      <CardFooter>
        <Button>View reports</Button>
        <Button variant="secondary">Share summary</Button>
      </CardFooter>
    </Card>
  )
}

/** The title is a heading, and Tab goes through the controls in reading order. */
async function check(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  await expect(canvas.getByRole('heading', { name: 'Weekly summary', level: 2 })).toBeVisible()
  for (const name of ['Edit', 'View reports', 'Share summary']) {
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name })).toHaveFocus()
  }
}

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => <Summary />,
  play: async ({ canvasElement }) => check(canvasElement),
})

export const OnMidnight = meta.story({
  name: 'On Midnight',
  globals: { ground: 'night' },
  render: () => <Summary />,
  play: async ({ canvasElement }) => check(canvasElement),
})

export const Small = meta.story({ name: 'Small', render: () => <Summary size="sm" /> })
