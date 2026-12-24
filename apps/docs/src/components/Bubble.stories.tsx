import { Bubble, BubbleContent, BubbleGroup } from 'minerva-ui-lib/components/bubble'
import { UntrustedText } from 'minerva-ui-lib/security'
import { expect, fn, userEvent } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({
  title: 'Components/Bubble',
  component: Bubble,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

/** Several things from the same person, close together. `muted` is quiet, for the side that says the most. */
export const Muted = meta.story({
  name: 'Muted, in a group',
  render: () => (
    <BubbleGroup>
      <Bubble variant="muted">
        <BubbleContent>There were 12 reports.</BubbleContent>
      </Bubble>
      <Bubble variant="muted">
        <BubbleContent>Four of them were phishing.</BubbleContent>
      </Bubble>
    </BubbleGroup>
  ),
})

/** The strongest, for the side that should stand out. `align="end"` is for the person who is reading. */
export const Default = meta.story({
  name: 'Default, at the end',
  render: () => (
    <div className="flex w-72 flex-col">
      <Bubble align="end">
        <BubbleContent>How many emails were reported this week?</BubbleContent>
      </Bubble>
    </div>
  ),
})

/** Only where `muted` cannot be seen on the surface behind it. Otherwise use `muted`. */
export const Secondary = meta.story({
  name: 'Secondary',
  render: () => (
    <Bubble variant="secondary">
      <BubbleContent>There were 12 reports.</BubbleContent>
    </Bubble>
  ),
})

/** A suggestion that people can press, such as the next question. */
export const Outline = meta.story({
  name: 'Outline, as a button',
  render: () => (
    <Bubble variant="outline">
      <BubbleContent render={<button type="button" />}>Show me the four</BubbleContent>
    </Bubble>
  ),
})

/** A long answer that needs the full width. */
export const Ghost = meta.story({
  name: 'Ghost',
  render: () => (
    <Bubble variant="ghost">
      <BubbleContent>All four pretended to come from a parcel service. They are in quarantine.</BubbleContent>
    </Bubble>
  ),
})

/** A message that could not be sent. Say so in words. */
export const Destructive = meta.story({
  name: 'Destructive',
  render: () => (
    <Bubble variant="destructive">
      <BubbleContent>This message could not be sent. Try again.</BubbleContent>
    </Bubble>
  ),
})

const choose = fn()

/** Works with the keyboard, and shows the focus ring. */
export const Choice = meta.story({
  name: 'As a button, pressed',
  tags: ['test-only'],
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

/** Whenever a message quotes an email. `UntrustedText` shows hidden characters, and long words stay inside the bubble. */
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

/** Every variant in a Midnight view. */
export const OnMidnight = meta.story({
  name: 'Variants on Midnight',
  globals: { ground: 'night' },
  render: () => (
    <div className="w-72 rounded-xl bg-card p-4 shadow-card">
      <BubbleGroup>
        <Bubble variant="default" align="end">
          <BubbleContent>How many emails were reported this week?</BubbleContent>
        </Bubble>
        <Bubble variant="secondary">
          <BubbleContent>There were 12 reports.</BubbleContent>
        </Bubble>
        <Bubble variant="muted">
          <BubbleContent>Four of them were phishing.</BubbleContent>
        </Bubble>
        <Bubble variant="outline">
          <BubbleContent>Show me the four</BubbleContent>
        </Bubble>
        <Bubble variant="ghost">
          <BubbleContent>All four pretended to come from a parcel service. They are in quarantine.</BubbleContent>
        </Bubble>
        <Bubble variant="destructive">
          <BubbleContent>This message could not be sent. Try again.</BubbleContent>
        </Bubble>
      </BubbleGroup>
    </div>
  ),
  play: async ({ canvas }) => {
    // Reversed, never violet: that marks the suggested step.
    await expectMeasures(canvas.getByText('How many emails were reported this week?'), { fill: '#FFFFFF', ink: '#0D0C27' })
  },
})

export const OnPaper = OnMidnight.extend({
  name: 'Variants on Paper',
  tags: ['test-only'],
  globals: { ground: 'paper' },
  play: async ({ canvas, canvasElement }) => {
    const group = canvasElement.querySelector<HTMLElement>('[data-slot="bubble-group"]')
    const first = slot(canvasElement, 'bubble')
    await expectMeasures(group, { gap: '8px' })
    await expectMeasures(canvas.getByText('How many emails were reported this week?'), { fill: '#242424', ink: '#F4F4F4', radius: '16px', padding: '8px 16px' })
    await expectMeasures(canvas.getByText('Four of them were phishing.'), { ink: '#242424', type: '16px / 300 / 24px / normal' })
    // At the end, and never wider than four fifths.
    await expect(first?.getBoundingClientRect().right).toBe(group?.getBoundingClientRect().right)
    await expect(first?.getBoundingClientRect().width).toBeLessThanOrEqual((group?.clientWidth ?? 0) * 0.8 + 1)
  },
})
