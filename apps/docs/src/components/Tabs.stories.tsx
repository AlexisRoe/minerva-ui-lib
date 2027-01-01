import { Tabs, TabsContent, TabsList, TabsTrigger } from 'minerva-ui-lib/components/tabs'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { arrows } from '../measure.ts'

const meta = preview.meta({
  title: 'Components/Tabs',
  component: Tabs,
  parameters: { layout: 'centered', grounds: ['light', 'dark'] },
})

/** Every tab has the same width, and together they fill the row. */
async function even({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> {
  const canvas = within(canvasElement)
  const widths = canvas.getAllByRole('tab').map((tab) => Math.round(tab.getBoundingClientRect().width))
  await expect(new Set(widths).size).toBe(1)
  await expect(canvas.getByRole('tablist').getBoundingClientRect().width).toBe(canvas.getByRole('tabpanel').getBoundingClientRect().width)
}

/** Views of the same thing, one at a time, inside a card or a part of the page. */
export const OnPaper = meta.story({
  name: 'Track',
  globals: { ground: 'light' },
  render: () => (
    <Tabs defaultValue="message" className="w-72 text-foreground">
      <TabsList aria-label="Email details">
        <TabsTrigger value="message">Message</TabsTrigger>
        <TabsTrigger value="headers">Headers</TabsTrigger>
        <TabsTrigger value="links">Links</TabsTrigger>
      </TabsList>
      <TabsContent value="message">Your parcel is waiting for you.</TabsContent>
      <TabsContent value="headers">Sent from a server in another country.</TabsContent>
      <TabsContent value="links">One link, to a new address.</TabsContent>
    </Tabs>
  ),
})

/** The views of a whole page, below its heading. */
export const LineOnPaper = meta.story({
  name: 'Line',
  globals: { ground: 'light' },
  render: () => (
    <Tabs defaultValue="message" className="w-72 text-foreground">
      <TabsList aria-label="Email details" variant="line">
        <TabsTrigger value="message">Message</TabsTrigger>
        <TabsTrigger value="headers">Headers</TabsTrigger>
        <TabsTrigger value="links">Links</TabsTrigger>
      </TabsList>
      <TabsContent value="message">Your parcel is waiting for you.</TabsContent>
      <TabsContent value="headers">Sent from a server in another country.</TabsContent>
      <TabsContent value="links">One link, to a new address.</TabsContent>
    </Tabs>
  ),
})

/** Two to four short labels on a phone or in a narrow card, where each tab should be easy to hit. */
export const FullWidth = meta.story({
  name: 'Full width',
  globals: { ground: 'light' },
  render: () => (
    <Tabs defaultValue="message" className="w-72 sm:w-lg text-foreground">
      <TabsList aria-label="Email details" fullWidth>
        <TabsTrigger value="message">Message</TabsTrigger>
        <TabsTrigger value="headers">Headers</TabsTrigger>
        <TabsTrigger value="links">Links</TabsTrigger>
      </TabsList>
      <TabsContent value="message">Your parcel is waiting for you.</TabsContent>
      <TabsContent value="headers">Sent from a server in another country.</TabsContent>
      <TabsContent value="links">One link, to a new address.</TabsContent>
    </Tabs>
  ),
  play: even,
})

/** When there are many views, or their names are long, and there is room at the side. */
export const Vertical = meta.story({
  name: 'Vertical',
  render: () => (
    <Tabs defaultValue="message" orientation="vertical" className="w-72 text-foreground">
      <TabsList aria-label="Email details" variant="line">
        <TabsTrigger value="message">Message</TabsTrigger>
        <TabsTrigger value="headers">Headers</TabsTrigger>
        <TabsTrigger value="links">Links</TabsTrigger>
      </TabsList>
      <TabsContent value="message">Your parcel is waiting for you.</TabsContent>
      <TabsContent value="headers">Sent from a server in another country.</TabsContent>
      <TabsContent value="links">One link, to a new address.</TabsContent>
    </Tabs>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical')
    await userEvent.tab()
    await userEvent.keyboard('{ArrowDown}')
    await waitFor(() => expect(canvas.getByRole('tab', { name: 'Headers' })).toHaveFocus())
  },
})

/** The same tabs in the dark mode. */
export const OnMidnight = OnPaper.extend({ name: 'Track, dark', globals: { ground: 'dark' } })

/** The line on the dark ground, for the contrast check. */
export const LineOnMidnight = LineOnPaper.extend({ tags: ['test-only'], name: 'Line, dark', globals: { ground: 'dark' } })

/** The line in full width, on the dark ground. */
export const FullWidthLine = meta.story({
  tags: ['test-only'],
  name: 'Full width, line',
  globals: { ground: 'dark' },
  render: () => (
    <Tabs defaultValue="message" className="w-72 sm:w-lg text-foreground">
      <TabsList aria-label="Email details" fullWidth variant="line">
        <TabsTrigger value="message">Message</TabsTrigger>
        <TabsTrigger value="headers">Headers</TabsTrigger>
        <TabsTrigger value="links">Links</TabsTrigger>
      </TabsList>
      <TabsContent value="message">Your parcel is waiting for you.</TabsContent>
      <TabsContent value="headers">Sent from a server in another country.</TabsContent>
      <TabsContent value="links">One link, to a new address.</TabsContent>
    </Tabs>
  ),
  play: even,
})

/** Arrow keys move, Enter opens, and Tab goes on to the view, which shows its focus. */
export const Keyboard = OnPaper.extend({
  tags: ['test-only'],
  name: 'Keyboard',
  play: async ({ canvasElement, globals }) => {
    const { next } = arrows(globals)
    const canvas = within(canvasElement)
    const headers = canvas.getByRole('tab', { name: 'Headers' })
    await userEvent.tab()
    await expect(canvas.getByRole('tab', { name: 'Message' })).toHaveFocus()
    await userEvent.keyboard(next)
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

/** The same on a page from right to left: the arrow keys go where they point. */
export const KeyboardRightToLeft = Keyboard.extend({ name: 'Keyboard, right to left', tags: ['test-only'], globals: { direction: 'rtl' } })
