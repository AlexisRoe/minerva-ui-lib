import { Avatar, AvatarFallback } from 'minerva-ui-lib/components/avatar'
import { Bubble, BubbleContent } from 'minerva-ui-lib/components/bubble'
import { Message, MessageAvatar, MessageContent, MessageFooter, MessageGroup, MessageHeader } from 'minerva-ui-lib/components/message'
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({
  title: 'Components/Message',
  component: Message,
  parameters: { grounds: ['paper', 'night'] },
})

const Talk = () => (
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
)

export const OnPaper = meta.story({
  name: 'On Paper',
  globals: { ground: 'paper' },
  render: () => <Talk />,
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
    await expect(own.right).toBe(row?.right)
  },
})

export const OnMidnight = meta.story({ name: 'On Midnight', globals: { ground: 'night' }, render: () => <Talk /> })

export const Narrow = meta.story({
  name: 'At 320px',
  globals: { ground: 'paper', viewport: { value: 'w320', isRotated: false } },
  render: () => <Talk />,
  play: async () => {
    await expect(window.innerWidth).toBe(320)
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  },
})
