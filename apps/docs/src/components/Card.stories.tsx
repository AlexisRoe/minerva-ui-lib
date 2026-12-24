import { Button } from 'minerva-ui-lib/components/button'
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from 'minerva-ui-lib/components/card'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Card',
  component: Card,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

/** The title is a heading, and Tab goes through the controls in reading order. */
async function check(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  await expect(canvas.getByRole('heading', { name: 'Weekly summary', level: 2 })).toBeVisible()
  for (const name of ['Edit', 'View reports', 'Share summary']) {
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name })).toHaveFocus()
  }
}

/** One thing with its title, its text and its actions. Leave out the parts you don't need. */
export const OnPaper = meta.story({
  name: 'With every part',
  globals: { ground: 'paper' },
  render: () => (
    <Card className="w-72 sm:w-96">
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
  ),
  play: async ({ canvasElement }) => check(canvasElement),
})

/** A short text or a control that only needs a surface. */
export const OnlyContent = meta.story({
  name: 'Only content',
  render: () => (
    <Card className="w-72">
      <CardContent>The next lesson starts on Monday.</CardContent>
    </Card>
  ),
})

/** Where space is tight, such as several small cards beside each other. */
export const Small = meta.story({
  name: 'Small',
  render: () => (
    <Card size="sm" className="w-72 sm:w-96">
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
  ),
})

/** The same card in a Midnight view. */
export const OnMidnight = OnPaper.extend({
  name: 'On Midnight',
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => check(canvasElement),
})
