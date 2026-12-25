import { Badge } from 'minerva-ui-lib/components/badge'
import { Button } from 'minerva-ui-lib/components/button'
import { Table, TableHead, TableHeader, TableRow } from 'minerva-ui-lib/components/table'
import { UntrustedText } from 'minerva-ui-lib/security'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Badge',
  component: Badge,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

/** An inline element with small text. */
async function check(canvasElement: HTMLElement): Promise<void> {
  for (const badge of within(canvasElement).getAllByText('In quarantine')) {
    await expect(badge.tagName).toBe('SPAN')
    await expect(getComputedStyle(badge).fontSize).toBe('12px')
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

/** Every variant on Midnight, on the ground and on a card. */
export const OnMidnight = meta.story({
  name: 'Variants on Midnight',
  globals: { ground: 'night' },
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
  name: 'Variants on Paper',
  tags: ['test-only'],
  globals: { ground: 'paper' },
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
