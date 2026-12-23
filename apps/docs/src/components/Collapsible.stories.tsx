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

function Example() {
  return (
    <Collapsible className="w-72">
      <CollapsibleTrigger>Technical details</CollapsibleTrigger>
      <CollapsibleContent>
        The sender's server is not on the list of allowed servers. <Link href="/help/servers">About allowed servers</Link>
      </CollapsibleContent>
    </Collapsible>
  )
}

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

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => <Example />,
  play: async ({ canvasElement }) => check(canvasElement),
})

export const OnMidnight = meta.story({
  name: 'On Midnight',
  globals: { ground: 'night' },
  render: () => <Example />,
  play: async ({ canvasElement }) => check(canvasElement),
})

/** The closed one and the open one, side by side. The content starts below the title. */
export const States = meta.story({
  name: 'Closed and open',
  render: () => (
    <div className="flex flex-col gap-4">
      <Example />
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

/** Without a look, for a trigger that brings its own. */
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
