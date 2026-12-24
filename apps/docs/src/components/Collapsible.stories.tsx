import { Button } from 'minerva-ui-lib/components/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from 'minerva-ui-lib/components/collapsible'
import { Link } from 'minerva-ui-lib/components/link'
import { ChevronDownIcon } from 'minerva-ui-lib/icons'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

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
        <ChevronDownIcon className="transition-[rotate] duration-200 in-data-panel-open:rotate-180" />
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
