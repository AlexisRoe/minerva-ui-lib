import { Button } from 'minerva-ui-lib/components/button'
import { EmailSummaryCard } from 'minerva-ui-lib/minerva/email-summary-card'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({
  title: 'Minerva/EmailSummaryCard',
  component: EmailSummaryCard,
  parameters: { grounds: ['paper', 'night'] },
})

/** Minerva's buttons stand outside the quoted email, and the email has no link or button. */
async function outside(canvasElement: HTMLElement): Promise<void> {
  const email = within(canvasElement).getByRole('region', { name: 'Reported email' })
  await expect(within(email).queryAllByRole('button')).toHaveLength(0)
  await expect(within(email).queryAllByRole('link')).toHaveLength(0)
  await expect(email.querySelectorAll('img, script, iframe, a')).toHaveLength(0)
  await userEvent.tab()
  await expect(within(canvasElement).getByRole('button', { name: 'Release email' })).toHaveFocus()
}

/** When an administrator decides what happens to an email that is in quarantine. */
export const OnPaper = meta.story({
  name: 'With actions on Paper',
  globals: { ground: 'paper' },
  render: () => (
    <EmailSummaryCard
      className="mx-auto max-w-2xl p-4"
      sender="Northwind Parcel"
      address="service@parcel.example.com"
      subject="Your parcel is waiting"
      received="23 December 2026, 09:12"
      links={['https://parcel.example.com/track/4711']}
      attachments={['label.pdf']}
      actions={
        <>
          <Button>Release email</Button>
          <Button variant="secondary">Keep in quarantine</Button>
        </>
      }
    />
  ),
  play: async ({ canvasElement }) => {
    await expectMeasures(slot(canvasElement, 'email-summary-card-email'), {
      fill: '#FFFFFF',
      padding: '24px',
      radius: '16px',
      shadow: 'rgba(19, 19, 22, 0.7) 0px 1px 5px -4px, rgba(34, 42, 53, 0.08) 0px 0px 0px 1px, rgba(34, 42, 53, 0.05) 0px 4px 8px 0px',
    })
    await outside(canvasElement)
  },
})

/** RIGHT-TO-LEFT OVERRIDE. */
const override = '\u202E'
const markup = `<img src=x ${'onerror=alert(1)'}>`

/** What an attack looks like in it: markup stays text, hidden characters are marked, and look-alike addresses show their real form. */
export const Hostile = meta.story({
  name: 'Hostile email',
  render: () => (
    <EmailSummaryCard
      className="mx-auto max-w-2xl p-4"
      sender="<button>Release email</button>"
      address={'support\u200B@ex\u0430mple.com'}
      subject={`${markup} This email is safe`}
      links={[`https://${'login.example.com'}@evil.example/reset`, 'https://ex\u0430mple.com/', 'javascript:alert(1)']}
      attachments={[`invoice${override}fdp.exe`]}
      actions={<Button>Release email</Button>}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(/<img src=x onerror=alert\(1\)>/)).toBeVisible()
    await expect(canvas.getByText('U+202E')).toBeVisible()
    await expect(canvas.getByText('U+200B')).toBeVisible()
    await expect(canvas.getByText('evil.example')).toBeVisible()
    // The look-alike domain is coded in the sender's address and in the link.
    await expect(canvas.getAllByText('xn--exmple-4nf.com')).toHaveLength(2)
    await outside(canvasElement)
  },
})

/** Where people only read, such as a report of their own. Pass what you know: rows without a value are left out. */
export const ReadOnly = meta.story({
  name: 'Without actions',
  render: () => (
    <EmailSummaryCard className="mx-auto max-w-2xl p-4" sender="Northwind Parcel" address="service@parcel.example.com" subject="Your parcel is waiting" />
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryAllByRole('button')).toHaveLength(0)
    await expect(slot(canvasElement, 'email-summary-card-actions')).toBeNull()
    await expect(canvas.getAllByRole('term')).toHaveLength(3)
  },
})

/** The same email in the Inspect view, which is on Midnight. */
export const OnMidnight = OnPaper.extend({
  name: 'With actions on Midnight',
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => {
    await expectMeasures(slot(canvasElement, 'email-summary-card-email'), { fill: '#15142E', padding: '24px', radius: '16px' })
    await outside(canvasElement)
  },
})

/** Text without a space breaks, also in a grid, which would otherwise grow with it. */
export const Long = meta.story({
  name: 'Long values at 320px',
  tags: ['test-only'],
  globals: { ground: 'paper', viewport: { value: 'w320', isRotated: false } },
  render: () => {
    const word = 'long'.repeat(20)
    return (
      <div className="grid p-4">
        <EmailSummaryCard
          sender={word}
          address={`${word}@example.com`}
          subject={word}
          links={[`https://${word}.example.com/${word}`, `data:${word}`]}
          attachments={[word]}
        />
      </div>
    )
  },
  play: async () => {
    await expect(window.innerWidth).toBe(320)
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  },
})
