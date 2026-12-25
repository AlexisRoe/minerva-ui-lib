import { Badge } from 'minerva-ui-lib/components/badge'
import { Button } from 'minerva-ui-lib/components/button'
import { Collapsible, CollapsibleArrow, CollapsibleContent, CollapsibleTrigger } from 'minerva-ui-lib/components/collapsible'
import { Link } from 'minerva-ui-lib/components/link'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({
  title: 'Components/Collapsible',
  component: Collapsible,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

/** Opens, closes and opens again with the keyboard, and Tab goes on into the content. */
async function check(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  const trigger = canvas.getByRole('button', { name: 'Technical details' })
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await userEvent.tab()
  await expect(trigger).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  await waitFor(() => expect(canvas.getByText(/^The sender's server/)).toBeVisible())
  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  await userEvent.keyboard(' ')
  await waitFor(() => expect(canvas.queryByText(/^The sender's server/)).toBeNull())
  await userEvent.keyboard('{Enter}')
  const link = await canvas.findByRole('link', { name: 'About allowed servers' })
  await userEvent.tab()
  await expect(link).toHaveFocus()
}

/** Details that only some people need, such as the technical side of an email. */
export const OnPaper = meta.story({
  name: 'Technical details',
  globals: { ground: 'paper' },
  render: () => (
    <Collapsible className="w-72">
      <CollapsibleTrigger>Technical details</CollapsibleTrigger>
      <CollapsibleContent>
        The sender's server is not on the list of allowed servers. <Link href="/help/servers">About allowed servers</Link>
      </CollapsibleContent>
    </Collapsible>
  ),
  play: async ({ canvasElement }) => check(canvasElement),
})

/** When most people need the details, but may want to put them away: `defaultOpen`. */
export const OpenAtFirst = meta.story({
  name: 'Open at first',
  render: () => (
    <Collapsible defaultOpen className="w-72">
      <CollapsibleTrigger>Headers</CollapsibleTrigger>
      <CollapsibleContent>Sent from a server in another country.</CollapsibleContent>
    </Collapsible>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Headers' })).toHaveAttribute('aria-expanded', 'true')
  },
})

/** When the trigger should look like something else, such as a button. An icon that turns shows that it opens. */
export const Plain = meta.story({
  name: 'Plain, with a button',
  render: () => (
    <Collapsible variant="plain" className="w-72 font-body text-body font-light">
      <CollapsibleTrigger render={<Button variant="secondary" />}>
        Technical details
        <CollapsibleArrow />
      </CollapsibleTrigger>
      <CollapsibleContent className="pt-3">The sender's server is not on the list of allowed servers.</CollapsibleContent>
    </Collapsible>
  ),
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Technical details' })
    await userEvent.click(trigger)
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  },
})

/** For a grid of cards with a summary each. The whole head of the card opens it, and the arrow turns. */
export const Raised = meta.story({
  name: 'Raised, with a summary',
  globals: { ground: 'paper' },
  render: () => (
    <Collapsible variant="raised" className="w-72">
      <h2>
        <CollapsibleTrigger className="flex flex-col gap-3">
          <span className="flex w-full items-center justify-between gap-3">
            <span className="text-lead font-medium">Payroll report</span>
            <span className="flex items-center gap-2">
              <Badge variant="secondary">Closed</Badge>
              <CollapsibleArrow />
            </span>
          </span>
          <span>Reported by 12 people</span>
        </CollapsibleTrigger>
      </h2>
      <CollapsibleContent>
        It asked for a password. <Link href="/help/passwords">About passwords</Link>
      </CollapsibleContent>
    </Collapsible>
  ),
  play: async ({ canvas, canvasElement }) => {
    const trigger = canvas.getByRole('button', { name: /Payroll report/ })
    const arrow = () => {
      const element = slot(canvasElement, 'collapsible-arrow')
      return element && getComputedStyle(element).rotate
    }
    await expectMeasures(slot(canvasElement, 'collapsible'), { radius: '16px' })
    // The whole head is the button, up to the edges of the card.
    await expect(trigger.getBoundingClientRect().width).toBe(slot(canvasElement, 'collapsible')?.getBoundingClientRect().width)
    await expect(arrow()).toBe('none')
    await userEvent.tab()
    await expect(trigger).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await waitFor(() => expect(arrow()).toBe('180deg'))
    const link = await canvas.findByRole('link', { name: 'About passwords' })
    await userEvent.tab()
    await expect(link).toHaveFocus()
    await userEvent.click(trigger)
    await waitFor(() => expect(canvas.queryByRole('link')).toBeNull())
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  },
})

/** The raised card in a Midnight view. */
export const RaisedOnMidnight = Raised.extend({ name: 'Raised on Midnight', globals: { ground: 'night' } })

/** Open, disabled, and one collapsible in another: each arrow follows its own trigger only. */
export const RaisedStates = meta.story({
  tags: ['test-only'],
  name: 'Raised: open, nested and disabled',
  globals: { viewport: { value: 'w320', isRotated: false } },
  render: () => (
    <div className="flex w-72 flex-col gap-4">
      <Collapsible variant="raised" defaultOpen>
        <CollapsibleTrigger className="flex items-center justify-between gap-3">
          Outer <CollapsibleArrow />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <Collapsible variant="plain">
            <CollapsibleTrigger render={<Button variant="secondary" />}>
              Inner <CollapsibleArrow />
            </CollapsibleTrigger>
            <CollapsibleContent>All data</CollapsibleContent>
          </Collapsible>
        </CollapsibleContent>
      </Collapsible>
      <Collapsible variant="raised" disabled>
        <CollapsibleTrigger className="flex items-center justify-between gap-3">
          Not available <CollapsibleArrow />
        </CollapsibleTrigger>
        <CollapsibleContent>Never shown</CollapsibleContent>
      </Collapsible>
    </div>
  ),
  play: async ({ canvas }) => {
    const turned = (name: string) => {
      const arrow = canvas.getByRole('button', { name }).querySelector('[data-slot=collapsible-arrow]')
      return arrow && getComputedStyle(arrow).rotate
    }
    await expect(turned('Outer')).toBe('180deg')
    await expect(turned('Inner')).toBe('none')
    await userEvent.click(canvas.getByRole('button', { name: 'Inner' }))
    await waitFor(() => expect(turned('Inner')).toBe('180deg'))
    canvas.getByRole('button', { name: 'Not available' }).focus()
    await userEvent.keyboard('{Enter}')
    await expect(canvas.queryByText('Never shown')).toBeNull()
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  },
})

/** The same card in a Midnight view. */
export const OnMidnight = OnPaper.extend({
  name: 'Technical details on Midnight',
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => check(canvasElement),
})

/** The closed one and the open one, side by side. The content starts below the title. */
export const States = meta.story({
  tags: ['test-only'],
  name: 'Closed and open',
  render: () => (
    <div className="flex flex-col gap-4">
      <Collapsible className="w-72">
        <CollapsibleTrigger>Technical details</CollapsibleTrigger>
        <CollapsibleContent>
          The sender's server is not on the list of allowed servers. <Link href="/help/servers">About allowed servers</Link>
        </CollapsibleContent>
      </Collapsible>
      <Collapsible defaultOpen className="w-72">
        <CollapsibleTrigger>
          <span>Headers</span>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <p>Sent from a server in another country.</p>
        </CollapsibleContent>
      </Collapsible>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const left = (text: string) => Math.round(canvas.getByText(text).getBoundingClientRect().left)
    await expect(left('Sent from a server in another country.')).toBe(left('Headers'))
  },
})
