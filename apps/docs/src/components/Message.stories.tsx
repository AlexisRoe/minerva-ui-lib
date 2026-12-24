import { Avatar, AvatarFallback } from 'minerva-ui-lib/components/avatar'
import { Bubble, BubbleContent } from 'minerva-ui-lib/components/bubble'
import { Message, MessageAvatar, MessageContent, MessageFooter, MessageGroup, MessageHeader } from 'minerva-ui-lib/components/message'
import { Text } from 'minerva-ui-lib/components/text'
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({
  title: 'Components/Message',
  component: Message,
  parameters: { grounds: ['paper', 'night'] },
})

/** A conversation between two sides. The name says who speaks, and the reader stands at the end. */
export const OnPaper = meta.story({
  name: 'A conversation',
  globals: { ground: 'paper' },
  render: () => (
    <div className="p-4">
      <div role="log" aria-label="Conversation" className="mx-auto flex max-w-lg flex-col gap-6 rounded-xl bg-card p-4 text-card-foreground shadow-card">
        <Message>
          <MessageAvatar>
            <Avatar aria-hidden="true">
              <AvatarFallback>IT</AvatarFallback>
            </Avatar>
          </MessageAvatar>
          <MessageContent>
            <MessageHeader>IT team</MessageHeader>
            <MessageGroup>
              <Bubble variant="muted">
                <BubbleContent>Thanks for reporting this.</BubbleContent>
              </Bubble>
              <Bubble variant="muted">
                <BubbleContent>It was a phishing email, and it is now in quarantine.</BubbleContent>
              </Bubble>
            </MessageGroup>
            <MessageFooter>10:42</MessageFooter>
          </MessageContent>
        </Message>
        <Message align="end">
          <MessageContent>
            <MessageHeader>You</MessageHeader>
            <Bubble>
              <BubbleContent>Good to know.</BubbleContent>
            </Bubble>
            <MessageFooter>10:45, read</MessageFooter>
          </MessageContent>
        </Message>
      </div>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('log', { name: 'Conversation' })).toBeVisible()
    await expectMeasures(slot(canvasElement, 'message-header'), { ink: '#242424' })
    // The avatar is level with the last bubble, not with the time.
    const avatar = slot(canvasElement, 'avatar')?.getBoundingClientRect()
    const last = canvas.getByText(/now in quarantine/).getBoundingClientRect()
    await expect(Math.abs((avatar?.bottom ?? 0) - last.bottom)).toBeLessThanOrEqual(2)
    // The reader's own message stands at the end.
    const own = canvas.getByText('Good to know.').getBoundingClientRect()
    const row = canvas.getByText('Good to know.').closest('[data-slot="message"]')?.getBoundingClientRect()
    await expect(own.right).toBeCloseTo(row?.right ?? 0, 2)
  },
})

/** An answer with a list or a table goes straight into `MessageContent`, without a bubble. */
export const LongAnswer = meta.story({
  name: 'A long answer',
  render: () => (
    <div className="max-w-lg p-4">
      <Message>
        <MessageContent>
          <span className="sr-only">Assistant:</span>
          <Text>Twelve emails were reported this week:</Text>
          <ul className="list-disc pl-5">
            <li>Four were phishing, and are in quarantine.</li>
            <li>Eight were harmless.</li>
          </ul>
        </MessageContent>
      </Message>
    </div>
  ),
})

/** The same conversation in a Midnight view. */
export const OnMidnight = OnPaper.extend({
  name: 'On Midnight',
  globals: { ground: 'night' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('log', { name: 'Conversation' })).toBeVisible()
  },
})

export const Narrow = OnPaper.extend({
  name: 'At 320px',
  tags: ['test-only'],
  globals: { ground: 'paper', viewport: { value: 'w320', isRotated: false } },
  play: async () => {
    await expect(window.innerWidth).toBe(320)
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  },
})
