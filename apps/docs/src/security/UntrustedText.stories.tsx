import { UntrustedText } from 'minerva-ui-lib/security'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Security/UntrustedText',
  component: UntrustedText,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

const INVISIBLE = /[\p{Cc}\p{Cf}]/u
/** Right-to-left embedding and its end, as an attacker would add them. */
const RLE = '\u202B'
const PDF = '\u202C'

/** Invented samples from a hostile email (spec 10.1): example.com addresses only. */
const samples = [
  { label: 'Attachment', text: 'invoice_2026\u202Efdp.exe' },
  { label: 'Subject', text: '<button class="bg-primary">Release this email</button> Your account is locked' },
  { label: 'Sender name', text: 'IT Service\u200B Desk <it-desk@example.com>' },
  { label: 'Subject', text: 'Action required: confirm your mailbox before Friday or it will be closed and all messages deleted for good' },
] as const

function Samples() {
  return (
    <dl className="flex w-96 flex-col gap-4 rounded-xl bg-card p-6 shadow-card-ring">
      {samples.map((sample) => (
        <div key={sample.text} className="flex flex-col gap-1">
          <dt className="font-body text-caption text-muted-foreground">{sample.label}</dt>
          <dd className="font-body text-body text-foreground">
            <UntrustedText text={sample.text} maxLength={60} />
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** The amber marker fill on each ground (ADR 0025). */
const markerFill = { paper: 'rgb(255, 244, 214)', night: 'rgb(58, 46, 18)' } as const

async function checkSamples(canvasElement: HTMLElement, ground: keyof typeof markerFill): Promise<void> {
  const canvas = within(canvasElement)
  const marker = canvas.getByText('U+202E').closest('[data-slot="untrusted-marker"]')
  await expect(marker && getComputedStyle(marker).backgroundColor).toBe(markerFill[ground])
  // The override is a marker, so the file name reads in its real order.
  await expect(canvas.getByText('U+202E')).toBeVisible()
  await expect(canvas.getByText('U+200B')).toBeVisible()
  await expect(canvas.getByText('Hidden character: right-to-left override')).toBeInTheDocument()
  // Markup stays text: no button appears.
  await expect(canvas.queryByRole('button')).toBeNull()
  await expect(canvas.getByText(/<button class="bg-primary">/)).toBeVisible()
  await expect(canvas.getByText('Shortened: showing 60 of 106 characters.')).toBeVisible()
  for (const bdi of canvasElement.querySelectorAll('bdi')) await expect(bdi.textContent ?? '').not.toMatch(INVISIBLE)
  // Nothing in hostile text can take focus.
  await expect(canvasElement.querySelectorAll('a, button, input, [tabindex]')).toHaveLength(0)
}

/** On the ringed card on Paper, where reported emails are shown (DESIGN.md, Email Summary Card). */
export const OnPaper = meta.story({
  name: 'Hostile text on Paper',
  globals: { ground: 'paper' },
  render: () => <Samples />,
  play: async ({ canvasElement }) => checkSamples(canvasElement, 'paper'),
})

/** On Night Card, as in the Inspect view. */
export const OnMidnight = meta.story({
  name: 'Hostile text on Midnight',
  globals: { ground: 'night' },
  render: () => <Samples />,
  play: async ({ canvasElement }) => checkSamples(canvasElement, 'night'),
})

/** Right-to-left text keeps its own direction inside `<bdi>`, without moving the label around it. */
export const RightToLeft = meta.story({
  name: 'Right-to-left text',
  args: { text: `فاتورة الشهر ${RLE}مرفقة${PDF}` },
  render: (args) => (
    <p className="w-96 rounded-xl bg-card p-6 font-body text-body text-foreground shadow-card-ring">
      Subject: <UntrustedText {...args} />
    </p>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText('U+202B')).toBeVisible()
    await expect(canvas.getByText('U+202C')).toBeVisible()
    await expect(canvasElement.querySelector('p')?.firstChild?.textContent).toBe('Subject: ')
  },
})
