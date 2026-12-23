import { Bubble, BubbleContent, BubbleGroup, type BubbleVariant } from 'minerva-ui-lib/components/bubble'
import { UntrustedText } from 'minerva-ui-lib/security'
import { expect, fn, userEvent } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({
  title: 'Components/Bubble',
  component: Bubble,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

const words: Record<BubbleVariant, string> = {
  default: 'How many emails were reported this week?',
  secondary: 'There were 12 reports.',
  muted: 'Four of them were phishing.',
  outline: 'Show me the four',
  ghost: 'All four pretended to come from a parcel service. They are in quarantine.',
  destructive: 'This message could not be sent. Try again.',
}

const Variants = () => (
  <div className="w-72 rounded-xl bg-card p-4 shadow-card">
    <BubbleGroup>
      {(Object.keys(words) as BubbleVariant[]).map((variant, index) => (
        <Bubble key={variant} variant={variant} align={index === 0 ? 'end' : 'start'}>
          <BubbleContent>{words[variant]}</BubbleContent>
        </Bubble>
      ))}
    </BubbleGroup>
  </div>
)

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => <Variants />,
  play: async ({ canvas, canvasElement }) => {
    const group = canvasElement.querySelector<HTMLElement>('[data-slot="bubble-group"]')
    const first = slot(canvasElement, 'bubble')
    await expectMeasures(group, { gap: '8px' })
    await expectMeasures(canvas.getByText(words.default), { fill: '#242424', ink: '#F4F4F4', radius: '16px', padding: '8px 16px' })
    await expectMeasures(canvas.getByText(words.muted), { ink: '#242424', type: '16px / 300 / 24px / normal' })
    // At the end, and never wider than four fifths.
    await expect(first?.getBoundingClientRect().right).toBe(group?.getBoundingClientRect().right)
    await expect(first?.getBoundingClientRect().width).toBeLessThanOrEqual((group?.clientWidth ?? 0) * 0.8 + 1)
  },
})

export const OnMidnight = meta.story({
  name: 'On Midnight',
  globals: { ground: 'night' },
  render: () => <Variants />,
  play: async ({ canvas }) => {
    // Reversed, never violet: that marks the suggested step.
    await expectMeasures(canvas.getByText(words.default), { fill: '#FFFFFF', ink: '#0D0C27' })
  },
})

const choose = fn()

/** A bubble that people press, such as a suggested question. */
export const Choice = meta.story({
  name: 'As a button',
  globals: { ground: 'paper' },
  render: () => (
    <Bubble variant="outline">
      <BubbleContent render={<button type="button" onClick={choose} />}>Show me the four</BubbleContent>
    </Bubble>
  ),
  play: async ({ canvas }) => {
    choose.mockClear()
    await userEvent.tab()
    const button = canvas.getByRole('button', { name: 'Show me the four' })
    await expect(button).toHaveFocus()
    await expect(getComputedStyle(button).outlineWidth).toBe('2px')
    await userEvent.keyboard('{Enter}')
    await expect(choose).toHaveBeenCalledOnce()
  },
})

/** Words from an email go through UntrustedText, and a long address stays inside the bubble. */
export const Untrusted = meta.story({
  name: 'Text from an email',
  globals: { ground: 'paper' },
  render: () => (
    <div className="flex w-72 flex-col">
      <Bubble variant="muted">
        <BubbleContent>
          The subject is <UntrustedText text={`Invoice\u200B ${'overdue'.repeat(12)} <b>now</b>`} />
        </BubbleContent>
      </Bubble>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(/<b>now<\/b>/)).toBeVisible()
    await expect(canvasElement.querySelector('b')).toBeNull()
    const content = slot(canvasElement, 'bubble-content')
    await expect(content?.scrollWidth).toBeLessThanOrEqual(content?.clientWidth ?? 0)
  },
})
