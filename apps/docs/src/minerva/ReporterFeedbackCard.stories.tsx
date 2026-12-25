import { Avatar, AvatarFallback } from 'minerva-ui-lib/components/avatar'
import { Link } from 'minerva-ui-lib/components/link'
import { ReporterFeedbackCard } from 'minerva-ui-lib/minerva/reporter-feedback-card'
import { UntrustedText } from 'minerva-ui-lib/security'
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({
  title: 'Minerva/ReporterFeedbackCard',
  component: ReporterFeedbackCard,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

/** When the email was an attack. It says what happened to it, and leads to a lesson. */
export const Phishing = meta.story({
  name: 'A phishing email',
  render: () => (
    <ReporterFeedbackCard
      className="w-72 sm:w-96"
      sender="IT team"
      avatar={
        <Avatar aria-hidden="true">
          <AvatarFallback>IT</AvatarFallback>
        </Avatar>
      }
      thanks="Thanks for reporting this."
      outcome="It was a phishing email, and it is now in quarantine."
      recommendation={
        <>
          Take two minutes for the lesson <Link href="/lessons/sender-address">Reading a sender address</Link>.
        </>
      }
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    await expectMeasures(slot(canvasElement, 'reporter-feedback-card'), {
      fill: '#F5F5F5',
      padding: '16px',
      radius: '12px',
      shadow: 'rgba(19, 19, 22, 0.7) 0px 1px 5px -4px, rgba(34, 42, 53, 0.1) 0px 0px 0px 1px, rgba(34, 42, 53, 0.05) 0px 4px 8px 0px',
    })
    await expectMeasures(slot(canvasElement, 'reporter-feedback-card-sender'), { type: '14px / 500 / 21px / normal' })
    // Thanks, outcome, recommendation, in this order.
    const parts = ['thanks', 'outcome', 'recommendation'].map((part) => slot(canvasElement, `reporter-feedback-card-${part}`) as HTMLElement)
    await expect(parts.map((part) => part.previousElementSibling?.getAttribute('data-slot')).slice(1)).toEqual([
      'reporter-feedback-card-thanks',
      'reporter-feedback-card-outcome',
    ])
    await expect(canvas.getByRole('link', { name: 'Reading a sender address' })).toBeVisible()
  },
})

/** When the email was real. Thank people all the same, so they report the next one too. */
export const Harmless = meta.story({
  name: 'A harmless email',
  render: () => (
    <ReporterFeedbackCard
      className="w-72 sm:w-96"
      sender="IT team"
      avatar={
        <Avatar aria-hidden="true">
          <AvatarFallback>IT</AvatarFallback>
        </Avatar>
      }
      thanks="Thanks for reporting this."
      outcome="It was a real invoice, and it is back in your inbox."
      recommendation="Keep reporting whatever looks odd to you."
    />
  ),
})

/** When the answer quotes the email. The words of the email go through `UntrustedText`. Without an `avatar` the name stands alone. */
export const Quoted = meta.story({
  name: 'With a quote from the email',
  render: () => (
    <ReporterFeedbackCard
      className="w-72 sm:w-96"
      sender="IT team"
      thanks="Thanks for reporting this."
      outcome={
        <>
          The email “<UntrustedText text="Your parcel is waiting" />” was a phishing email. Nobody else opened it.
        </>
      }
      recommendation="Check the sender address before you open a link."
    />
  ),
  play: async ({ canvasElement }) => {
    await expect(slot(canvasElement, 'untrusted-text')).toHaveTextContent('Your parcel is waiting')
    await expect(slot(canvasElement, 'reporter-feedback-card-sender')?.previousElementSibling).toBeNull()
  },
})
