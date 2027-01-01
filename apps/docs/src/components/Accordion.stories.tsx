import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from 'minerva-ui-lib/components/accordion'
import { Link } from 'minerva-ui-lib/components/link'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Accordion',
  component: Accordion,
  parameters: { layout: 'centered', grounds: ['light', 'dark'] },
})

/** The triggers are headings. Tab goes through the open part, and opening one closes the other. */
async function check(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  await expect(canvas.getAllByRole('heading', { level: 2 })).toHaveLength(3)
  const first = canvas.getByRole('button', { name: 'How do I report an email?' })
  const second = canvas.getByRole('button', { name: /^What happens/ })
  await expect(first).toHaveAttribute('aria-expanded', 'true')
  await userEvent.tab()
  await expect(first).toHaveFocus()
  await userEvent.tab()
  await expect(canvas.getByRole('link', { name: 'More about reporting' })).toHaveFocus()
  await userEvent.tab()
  await expect(second).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  await waitFor(() => expect(canvas.getByText(/^Your security team looks/)).toBeVisible())
  await waitFor(() => expect(canvas.queryByRole('link')).toBeNull())
  await expect(first).toHaveAttribute('aria-expanded', 'false')
}

/** Common questions, of which people need one or two. Opening one closes the other. */
export const OnPaper = meta.story({
  name: 'Questions',
  globals: { ground: 'light' },
  render: () => (
    <Accordion defaultValue={['report']} className="w-72 sm:w-96">
      <AccordionItem value="report">
        <AccordionTrigger level={2}>How do I report an email?</AccordionTrigger>
        <AccordionContent>
          Select it in Outlook, then press "Report email". <Link href="/help/report">More about reporting</Link>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="next">
        <AccordionTrigger level={2}>What happens to an email after I have reported it?</AccordionTrigger>
        <AccordionContent>Your security team looks at it and writes back to you.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="off" disabled>
        <AccordionTrigger level={2}>Who can see my reports?</AccordionTrigger>
        <AccordionContent>Your security team.</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
  play: async ({ canvasElement }) => check(canvasElement),
})

/** When people compare parts, or need several at once: `multiple` keeps the others open. */
export const Multiple = meta.story({
  name: 'Several open',
  render: () => (
    <Accordion multiple defaultValue={['sender']} className="w-72 sm:w-96">
      <AccordionItem value="sender">
        <AccordionTrigger level={2}>Sender</AccordionTrigger>
        <AccordionContent>The address belongs to another domain.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="links">
        <AccordionTrigger level={2}>Links</AccordionTrigger>
        <AccordionContent>One link, to a page that was made yesterday.</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Links' }))
    await waitFor(() => expect(canvas.getByText(/^One link/)).toBeVisible())
    await expect(canvas.getByRole('button', { name: 'Sender' })).toHaveAttribute('aria-expanded', 'true')
  },
})

/** The same questions in the dark mode. */
export const OnMidnight = OnPaper.extend({
  name: 'Questions, dark',
  globals: { ground: 'dark' },
  play: async ({ canvasElement }) => check(canvasElement),
})

/** The same on a page from right to left. */
export const RightToLeft = OnPaper.extend({ name: 'Right to left', tags: ['test-only'], globals: { direction: 'rtl' } })
