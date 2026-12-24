import { Button } from 'minerva-ui-lib/components/button'
import { expect, fn, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Button',
  component: Button,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
  args: { onClick: fn() },
})

function Variants() {
  return (
    <div className="flex flex-wrap items-center gap-2.5 p-6">
      <Button>Report email</Button>
      <Button variant="secondary">View findings</Button>
      <Button variant="ghost">Undo</Button>
    </div>
  )
}

/** Each variant on Paper, on the ground and on a white card (all three look the same there). */
export const OnPaper = meta.story({
  name: 'Variants on Paper',
  globals: { ground: 'paper' },
  render: () => (
    <div className="flex flex-col gap-6">
      <Variants />
      <div className="rounded-xl bg-card shadow-card">
        <Variants />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const buttons = within(canvasElement).getAllByRole('button')
    await expect(buttons).toHaveLength(6)
    // Secondary is white with an Ink border, on the ground and on a card.
    for (const button of within(canvasElement).getAllByRole('button', { name: 'View findings' })) {
      await expect(getComputedStyle(button).backgroundColor).toBe('rgb(255, 255, 255)')
      await expect(getComputedStyle(button).boxShadow).toContain('rgb(36, 36, 36) 0px 0px 0px 1px inset')
      await expect(button.getBoundingClientRect().height).toBe(buttons[0]?.getBoundingClientRect().height)
    }
  },
})

/**
 * Hover lightens the fill and pressing moves the button down 1px, as in shadcn. The gradient sits
 * on its flat colour, so the hover colour fades in without passing through transparent.
 */
export const Hover = meta.story({
  args: { children: 'Report email' },
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Report email' })
    await expect(getComputedStyle(button).cursor).toBe('pointer')
    // Under the gradient: Ink, not transparent. A transparent base made the label flicker.
    await expect(getComputedStyle(button).backgroundColor).toBe('rgb(36, 36, 36)')
    await userEvent.click(button)
    await expect(args.onClick).toHaveBeenCalledTimes(1)
  },
})

/** On Midnight, primary is the violet CTA and secondary has a white border. */
export const OnMidnight = meta.story({
  name: 'Variants on Midnight',
  globals: { ground: 'night' },
  render: () => (
    <div className="rounded-xl bg-card">
      <Variants />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const primary = within(canvasElement).getByRole('button', { name: 'Report email' })
    await expect(getComputedStyle(primary).backgroundImage).toContain('rgb(99, 73, 234)')
    await expect(getComputedStyle(primary).boxShadow).toBe('none')
    const secondary = within(canvasElement).getByRole('button', { name: 'View findings' })
    await expect(getComputedStyle(secondary).backgroundColor).toBe('rgb(21, 20, 46)')
    await expect(getComputedStyle(secondary).boxShadow).toContain('rgb(255, 255, 255) 0px 0px 0px 1px inset')
    // Every variant shows the night focus ring (spec 6.1, rule 5).
    for (const button of within(canvasElement).getAllByRole('button')) {
      await userEvent.tab()
      await expect(button).toHaveFocus()
      // The gap covers the inner 2px, so 2px of the line can be seen, as on Paper.
      await expect(getComputedStyle(button).boxShadow).toContain('rgb(43, 37, 75) 0px 0px 0px 2px, rgb(194, 146, 255) 0px 0px 0px 4px')
    }
  },
})

/** Works with Enter and Space, and shows the focus ring (spec 6.1, rule 5). */
export const Keyboard = meta.story({
  args: { children: 'Report email' },
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Report email' })
    await userEvent.tab()
    await expect(button).toHaveFocus()
    await expect(getComputedStyle(button).outlineStyle).toBe('solid')
    await expect(getComputedStyle(button).outlineWidth).toBe('2px')
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    await expect(args.onClick).toHaveBeenCalledTimes(2)
  },
})

/** Disabled: 50% opacity, with the reason written beside it (spec 5.3). Prefer an enabled button that explains. */
export const Disabled = meta.story({
  render: (args) => (
    <div className="flex flex-col items-start gap-2 p-6">
      <Button {...args} disabled aria-describedby="release-reason">
        Release email
      </Button>
      <p id="release-reason" className="text-label text-foreground">
        Inspect the email before you release it.
      </p>
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Release email' })
    await expect(button).toBeDisabled()
    await expect(getComputedStyle(button).opacity).toBe('0.5')
    await userEvent.click(button, { pointerEventsCheck: 0 })
    await expect(args.onClick).not.toHaveBeenCalled()
  },
})
