import { Badge } from 'minerva-ui-lib/components/badge'
import { Button } from 'minerva-ui-lib/components/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'minerva-ui-lib/components/table'
import { UntrustedText } from 'minerva-ui-lib/security'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Badge',
  component: Badge,
  parameters: { layout: 'centered', grounds: ['light', 'dark'] },
})

/** An inline element with small text. */
async function check(canvasElement: HTMLElement): Promise<void> {
  for (const badge of within(canvasElement).getAllByText('In quarantine')) {
    await expect(badge.tagName).toBe('SPAN')
    await expect(getComputedStyle(badge).fontSize).toBe('10px')
  }
}

/** Most badges: a state in words, or a category. */
export const Secondary = meta.story({
  render: () => <Badge variant="secondary">In quarantine</Badge>,
})

/** The one badge in a view that should be seen first, such as a count of new things. */
export const Default = meta.story({
  render: () => <Badge>3 new</Badge>,
})

/** The quietest: a category that helps to sort, or a plain fact such as a licence or a version. */
export const Outline = meta.story({
  render: () => <Badge variant="outline">Newsletter</Badge>,
})

/** The state of one thing. The word says it, the colour helps to find it in a long list. */
export const States = meta.story({
  render: () => (
    <div className="flex flex-wrap gap-2.5">
      <Badge variant="info">Checking</Badge>
      <Badge variant="success">Released</Badge>
      <Badge variant="warning">Waiting</Badge>
      <Badge variant="error">Failed</Badge>
      <Badge variant="suspicious">Suspicious</Badge>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const fills = [...canvasElement.querySelectorAll('[data-slot=badge]')].map((badge) => getComputedStyle(badge).backgroundColor)
    await expect(new Set(fills).size).toBe(5)
  },
})

/** A label that people name and colour themselves, such as in their own list of cases. The colour is the one they chose. */
export const Labels = meta.story({
  name: 'Labels people colour themselves',
  render: () => (
    <div className="flex flex-wrap gap-2.5">
      <Badge color="red">Urgent</Badge>
      <Badge color="orange">Parcels</Badge>
      <Badge color="yellow">Ask Robin</Badge>
      <Badge color="green">Training</Badge>
      <Badge color="blue">Berlin</Badge>
      <Badge color="purple">Finance</Badge>
      <Badge color="gray">Newsletter</Badge>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const squares = [...canvasElement.querySelectorAll('[data-slot=badge-color]')]
    await expect(new Set(squares.map((square) => getComputedStyle(square).backgroundColor)).size).toBe(7)
    for (const square of squares) {
      const { width, height } = square.getBoundingClientRect()
      await expect([width, height]).toEqual([10, 10])
    }
  },
})

/** A label never looks like a state: the state is filled, the label has a small square. So both can stand in one row. */
export const LabelsBesideStates = meta.story({
  name: 'Labels beside states',
  render: () => (
    <Table aria-label="Labels beside states">
      <TableHeader>
        <TableRow>
          <TableHead>Label</TableHead>
          <TableHead>States</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {(['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'gray'] as const).map((color) => (
          <TableRow key={color}>
            <TableCell>
              <Badge color={color}>{color}</Badge>
            </TableCell>
            <TableCell>
              <div className="flex flex-wrap gap-2.5">
                <Badge variant="suspicious">Suspicious</Badge>
                <Badge variant="warning">Waiting</Badge>
                <Badge variant="error">Failed</Badge>
                <Badge variant="success">Released</Badge>
                <Badge variant="info">Checking</Badge>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
  play: async ({ canvas, canvasElement }) => {
    const fillOf = (element: Element): string => getComputedStyle(element).backgroundColor
    const states = [...canvasElement.querySelectorAll('[data-slot=badge]:not([data-variant=outline])')].map(fillOf)
    await expect(new Set(states).size).toBe(5)
    for (const color of ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'gray']) {
      const label = canvas.getByText(color)
      await expect(fillOf(label)).toBe('rgba(0, 0, 0, 0)')
      await expect(states).not.toContain(fillOf(label.firstElementChild as Element))
    }
  },
})

export const LabelsBesideStatesDark = LabelsBesideStates.extend({ name: 'Labels beside states, dark', globals: { ground: 'dark' } })

/** Several badges on one thing. As a real list, screen readers say how many there are. */
export const AsListItem = meta.story({
  name: 'As a list item',
  render: () => (
    <ul className="flex gap-2.5">
      <Badge variant="secondary" render={<li />}>
        Phishing
      </Badge>
      <Badge variant="secondary" render={<li />}>
        Passwords
      </Badge>
    </ul>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('listitem')).toHaveLength(2)
  },
})

/** Every variant on the dark ground, on the ground and on a card. */
export const OnMidnight = meta.story({
  name: 'Variants, dark',
  globals: { ground: 'dark' },
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2.5 px-6">
        <Badge>3 new</Badge>
        <Badge variant="secondary">In quarantine</Badge>
        <Badge variant="outline">Newsletter</Badge>
        <Badge variant="info">Checking</Badge>
        <Badge variant="success">Released</Badge>
        <Badge variant="warning">Waiting</Badge>
        <Badge variant="error">Failed</Badge>
        <Badge variant="suspicious">Suspicious</Badge>
      </div>
      <div className="flex flex-wrap gap-2.5 rounded-xl bg-card p-6 shadow-card">
        <Badge>3 new</Badge>
        <Badge variant="secondary">In quarantine</Badge>
        <Badge variant="outline">Newsletter</Badge>
        <Badge variant="info">Checking</Badge>
        <Badge variant="success">Released</Badge>
        <Badge variant="warning">Waiting</Badge>
        <Badge variant="error">Failed</Badge>
        <Badge variant="suspicious">Suspicious</Badge>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => check(canvasElement),
})

export const OnPaper = OnMidnight.extend({
  name: 'Variants, light',
  tags: ['test-only'],
  globals: { ground: 'light' },
  play: async ({ canvasElement }) => check(canvasElement),
})

/** Capitals hide look-alikes, such as I and l. So text from an email keeps its own letters, whatever it stands in. */
export const Untrusted = meta.story({
  name: 'Untrusted text keeps its letters',
  tags: ['test-only'],
  render: () => (
    <div className="flex flex-col items-start gap-4">
      <Badge>
        <UntrustedText text="paypaI.example.com" />
      </Badge>
      <Button>
        <UntrustedText text="paypaI.example.com" />
      </Button>
      <Table aria-label="Senders">
        <TableHeader>
          <TableRow>
            <TableHead>
              <UntrustedText text="paypaI.example.com" />
            </TableHead>
          </TableRow>
        </TableHeader>
      </Table>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    // The frame around it is in capitals, or this would prove nothing.
    for (const name of ['badge', 'button', 'table-head']) {
      await expect(getComputedStyle(canvasElement.querySelector(`[data-slot=${name}]`) as Element).textTransform).toBe('uppercase')
    }
    const texts = canvas.getAllByText('paypaI.example.com')
    await expect(texts).toHaveLength(3)
    for (const text of texts) {
      await expect(getComputedStyle(text).textTransform).toBe('none')
      await expect(getComputedStyle(text).letterSpacing).toBe('normal')
    }
  },
})

/** A label is typed by a person or comes from an import, so its word is untrusted too. */
export const UntrustedLabel = meta.story({
  name: 'A coloured label keeps its letters',
  tags: ['test-only'],
  render: () => (
    <Badge color="red">
      <UntrustedText text="paypaI.example.com" />
    </Badge>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(getComputedStyle(canvasElement.querySelector('[data-slot=badge]') as Element).textTransform).toBe('uppercase')
    await expect(getComputedStyle(canvas.getByText('paypaI.example.com')).textTransform).toBe('none')
    await expect(getComputedStyle(canvas.getByText('paypaI.example.com')).letterSpacing).toBe('normal')
  },
})
