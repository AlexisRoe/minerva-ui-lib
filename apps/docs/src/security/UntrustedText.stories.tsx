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

/** For everything an email says about itself. A disguised file name, markup and a hidden character are harmless here, and a long subject is cut. */
export const OnPaper = meta.story({
  name: 'Hostile text on Paper',
  globals: { ground: 'paper' },
  render: () => (
    <dl className="flex w-96 flex-col gap-4 rounded-xl bg-card p-6 font-body text-body text-foreground shadow-card-ring">
      <div className="flex flex-col gap-1">
        <dt className="font-body text-caption text-muted-foreground">Attachment</dt>
        <dd>
          <UntrustedText text={'invoice_2026\u202Efdp.exe'} maxLength={60} />
        </dd>
      </div>
      <div className="flex flex-col gap-1">
        <dt className="font-body text-caption text-muted-foreground">Subject</dt>
        <dd>
          <UntrustedText text={'<button class="bg-primary">Release this email</button> Your account is locked'} maxLength={60} />
        </dd>
      </div>
      <div className="flex flex-col gap-1">
        <dt className="font-body text-caption text-muted-foreground">Sender name</dt>
        <dd>
          <UntrustedText text={'IT Service\u200B Desk <it-desk@example.com>'} maxLength={60} />
        </dd>
      </div>
      <div className="flex flex-col gap-1">
        <dt className="font-body text-caption text-muted-foreground">Subject</dt>
        <dd>
          <UntrustedText text="Action required: confirm your mailbox before Friday or it will be closed and all messages deleted for good" maxLength={60} />
        </dd>
      </div>
    </dl>
  ),
  play: async ({ canvasElement }) => checkSamples(canvasElement, 'paper'),
})

/** For a subject in Arabic or Hebrew. It keeps its own direction, and the label beside it stays where it is. */
export const RightToLeft = meta.story({
  name: 'Right-to-left text',
  render: () => (
    <p className="w-96 rounded-xl bg-card p-6 font-body text-body text-foreground shadow-card-ring">
      Subject: <UntrustedText text={`فاتورة الشهر ${RLE}مرفقة${PDF}`} />
    </p>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText('U+202B')).toBeVisible()
    await expect(canvas.getByText('U+202C')).toBeVisible()
    await expect(canvasElement.querySelector('p')?.firstChild?.textContent).toBe('Subject: ')
  },
})

/** The same text in the Inspect view, which is on Midnight. */
export const OnMidnight = OnPaper.extend({
  name: 'Hostile text on Midnight',
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => checkSamples(canvasElement, 'night'),
})
