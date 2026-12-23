import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from 'minerva-ui-lib/components/accordion'
import { Link } from 'minerva-ui-lib/components/link'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Accordion',
  component: Accordion,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function Example() {
  return (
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
  )
}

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
