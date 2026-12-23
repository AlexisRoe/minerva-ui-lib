import { Tabs, TabsContent, TabsList, TabsTrigger, type TabsVariant } from 'minerva-ui-lib/components/tabs'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Tabs',
  component: Tabs,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function Email({ variant, orientation }: { variant?: TabsVariant; orientation?: 'horizontal' | 'vertical' }) {
  return (
    <Tabs defaultValue="message" orientation={orientation} className="w-72 text-foreground">
      <TabsList aria-label="Email details" variant={variant}>
        <TabsTrigger value="message">Message</TabsTrigger>
        <TabsTrigger value="headers">Headers</TabsTrigger>
        <TabsTrigger value="links">Links</TabsTrigger>
      </TabsList>
      <TabsContent value="message">Your parcel is waiting for you.</TabsContent>
      <TabsContent value="headers">Sent from a server in another country.</TabsContent>
      <TabsContent value="links">One link, to a new address.</TabsContent>
    </Tabs>
  )
}

/** Arrow keys move, Enter opens, and Tab goes on to the view, which shows its focus. */
export const Keyboard = meta.story({
  name: 'Keyboard',
  render: () => <Email />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const headers = canvas.getByRole('tab', { name: 'Headers' })
    await userEvent.tab()
    await expect(canvas.getByRole('tab', { name: 'Message' })).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    await waitFor(() => expect(headers).toHaveFocus())
    await expect(headers).toHaveAttribute('aria-selected', 'false')
    await userEvent.keyboard('{Enter}')
    await expect(headers).toHaveAttribute('aria-selected', 'true')
    await expect(canvas.getByRole('tabpanel', { name: 'Headers' })).toHaveTextContent('Sent from a server')
    await userEvent.tab()
    await expect(canvas.getByRole('tabpanel')).toHaveFocus()
    await expect(getComputedStyle(canvas.getByRole('tabpanel')).outlineStyle).toBe('solid')
  },
})

export const OnPaper = meta.story({ name: 'Track on Paper', globals: { ground: 'paper' }, render: () => <Email /> })
export const OnMidnight = meta.story({ name: 'Track on Midnight', globals: { ground: 'night' }, render: () => <Email /> })
export const LineOnPaper = meta.story({ name: 'Line on Paper', globals: { ground: 'paper' }, render: () => <Email variant="line" /> })
export const LineOnMidnight = meta.story({ name: 'Line on Midnight', globals: { ground: 'night' }, render: () => <Email variant="line" /> })

/** Up and Down move between the tabs. */
export const Vertical = meta.story({
  name: 'Vertical',
  render: () => <Email orientation="vertical" variant="line" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical')
    await userEvent.tab()
    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(canvas.getByRole('tab', { name: 'Headers' })).toHaveFocus())
  },
})
