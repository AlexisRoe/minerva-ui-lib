import { Badge } from 'minerva-ui-lib/components/badge'
import { Button } from 'minerva-ui-lib/components/button'
import { Card, CardContent } from 'minerva-ui-lib/components/card'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Stack } from 'minerva-ui-lib/components/stack'
import { Text } from 'minerva-ui-lib/components/text'
import { InboxIcon } from 'minerva-ui-lib/icons'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({
  title: 'Components/Stack',
  component: Stack,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

/** A real list with 10px between its items, and a row that wraps with 8px. */
async function check(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  const list = canvas.getByRole('list', { name: 'Reports' })
  await expect(getComputedStyle(list).rowGap).toBe('10px')
  await expect(getComputedStyle(list).flexDirection).toBe('column')
  const row = canvas.getByText('Finance').parentElement as HTMLElement
  await expect(getComputedStyle(row).columnGap).toBe('8px')
  await expect(row.getBoundingClientRect().height).toBeGreaterThan(40)
}

/** Stacks inside a stack: a list under each other, and a row that wraps when there is no room. */
export const OnPaper = meta.story({
  name: 'A list and a row',
  globals: { ground: 'paper' },
  render: () => (
    <Stack gap="2xl" className="w-72 font-body text-label font-normal">
      <Stack render={<ul aria-label="Reports" />}>
        <li>12 emails reported</li>
        <li>3 were suspicious</li>
      </Stack>
      <Stack direction="row" gap="sm">
        <Badge variant="secondary">Finance</Badge>
        <Badge variant="secondary">Legal</Badge>
        <Badge variant="secondary">People</Badge>
        <Badge variant="secondary">Security</Badge>
        <Badge variant="secondary">Support</Badge>
        <Badge variant="secondary">Sales</Badge>
      </Stack>
    </Stack>
  ),
  play: async ({ canvasElement }) => check(canvasElement),
})

/** Most things, such as two buttons beside each other. This is the gap you get without `gap`. */
export const DefaultGap = meta.story({
  name: 'Gap: most things',
  render: () => (
    <Stack direction="row">
      <Button>Release email</Button>
      <Button variant="secondary">Keep in quarantine</Button>
    </Stack>
  ),
  play: async ({ canvasElement }) => expectMeasures(slot(canvasElement, 'stack'), { gap: '10px' }),
})

/** `xs` and `sm` keep together what is read as one thing: an icon and its words, or the inside of a control. */
export const InsideControl = meta.story({
  name: 'Gap: an icon and its words',
  render: () => (
    <Stack direction="row" gap="sm" className="font-body text-label font-normal">
      <InboxIcon size={20} />
      <span>12 emails reported</span>
    </Stack>
  ),
  play: async ({ canvasElement }) => expectMeasures(slot(canvasElement, 'stack'), { gap: '8px' }),
})

/** `md` and `lg` separate the things inside one card. */
export const InsideCard = meta.story({
  name: 'Gap: inside a card',
  render: () => (
    <Card className="w-72">
      <CardContent>
        <Stack gap="lg">
          <Text>Three of the reported emails were suspicious.</Text>
          <Button variant="secondary">View findings</Button>
        </Stack>
      </CardContent>
    </Card>
  ),
  play: async ({ canvasElement }) => expectMeasures(slot(canvasElement, 'stack'), { gap: '16px' }),
})

/** `xl`, `2xl` and `3xl` separate cards. */
export const BetweenCards = meta.story({
  name: 'Gap: between cards',
  render: () => (
    <Stack gap="xl" className="w-72">
      <Card>
        <CardContent>12 emails reported</CardContent>
      </Card>
      <Card>
        <CardContent>3 were suspicious</CardContent>
      </Card>
    </Stack>
  ),
  play: async ({ canvasElement }) => expectMeasures(slot(canvasElement, 'stack'), { gap: '20px' }),
})

/** `4xl` separates the blocks of a page, each with a heading of its own. */
export const BetweenBlocks = meta.story({
  name: 'Gap: between blocks of a page',
  render: () => (
    <Stack gap="4xl" className="w-72">
      <Stack>
        <Heading level={2} size="title">
          Reported emails
        </Heading>
        <Text>12 this week, from four teams.</Text>
      </Stack>
      <Stack>
        <Heading level={2} size="title">
          Lessons
        </Heading>
        <Text>The next one starts on Monday.</Text>
      </Stack>
    </Stack>
  ),
  play: async ({ canvasElement }) => expectMeasures(slot(canvasElement, 'stack'), { gap: '48px' }),
})

/** When things stand under each other on a phone, and side by side where there is room. */
export const Responsive = meta.story({
  name: 'Side by side from 640px',
  render: () => (
    <Stack className="sm:flex-row">
      <Button>Release email</Button>
      <Button variant="secondary">Keep in quarantine</Button>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const direction = getComputedStyle(slot(canvasElement, 'stack') as Element).flexDirection
    await expect(direction).toBe(window.innerWidth >= 640 ? 'row' : 'column')
  },
})

/** It has no colour, so it is the same on both grounds. */
export const OnMidnight = OnPaper.extend({
  name: 'On Midnight',
  tags: ['test-only'],
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => check(canvasElement),
})
