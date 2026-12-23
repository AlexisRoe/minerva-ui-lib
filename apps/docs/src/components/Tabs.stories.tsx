import { Tabs, TabsContent, TabsList, TabsTrigger, type TabsVariant } from 'minerva-ui-lib/components/tabs'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Tabs',
  component: Tabs,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

function Email({ variant, orientation, fullWidth }: { variant?: TabsVariant; orientation?: 'horizontal' | 'vertical'; fullWidth?: boolean }) {
  return (
    <Tabs defaultValue="message" orientation={orientation} className={fullWidth ? 'w-72 text-foreground sm:w-lg' : 'w-72 text-foreground'}>
      <TabsList aria-label="Email details" variant={variant} fullWidth={fullWidth}>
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

/** Every tab has the same width, and together they fill the row. */
async function even({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> {
  const canvas = within(canvasElement)
  const widths = canvas.getAllByRole('tab').map((tab) => Math.round(tab.getBoundingClientRect().width))
  await expect(new Set(widths).size).toBe(1)
  await expect(canvas.getByRole('tablist').getBoundingClientRect().width).toBe(canvas.getByRole('tabpanel').getBoundingClientRect().width)
}
export const FullWidth = meta.story({ name: 'Full width, track', globals: { ground: 'paper' }, render: () => <Email fullWidth />, play: even })
export const FullWidthLine = meta.story({
  name: 'Full width, line',
  globals: { ground: 'night' },
  render: () => <Email fullWidth variant="line" />,
  play: even,
})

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
