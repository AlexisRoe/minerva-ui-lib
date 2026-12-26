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
const markerFill = { paper: 'rgb(255, 244, 214)', night: 'rgb(51, 39, 10)' } as const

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
  name: 'Hostile text, light',
  globals: { ground: 'paper' },
  render: () => (
    <dl className="flex w-96 flex-col gap-4 rounded-xl bg-card p-6 font-body text-body text-foreground shadow-card">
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

/** A black flag with letters as tag characters, which nobody sees, and the character that ends them. */
const flag = (letters: string): string => `\u{1F3F4}${Array.from(letters, (letter) => String.fromCodePoint(0xe0000 + letter.charCodeAt(0))).join('')}\u{E007F}`
/** Technologist with a skin tone, heart on fire and the flag of England. */
const EMOJI = [['👩🏽', '💻'].join('\u200D'), ['❤️', '🔥'].join('\u200D'), flag('gbeng')].join(' ')
/** Unicode does not recommend this one. */
const UNKNOWN_FLAG = flag('ustx')

/** For a harmless subject with emoji. Joiners and tags inside a known emoji are part of it. Anywhere else, also right beside one, they get their marker. */
export const Emoji = meta.story({
  name: 'Emoji',
  render: () => (
    <dl className="flex w-full max-w-96 flex-col gap-4 rounded-xl bg-card p-6 font-body text-body text-foreground shadow-card">
      <div className="flex flex-col gap-1">
        <dt className="font-body text-caption text-muted-foreground">Subject</dt>
        <dd data-testid="known">
          <UntrustedText text={`Team update ${EMOJI}`} />
        </dd>
      </div>
      <div className="flex flex-col gap-1">
        <dt className="font-body text-caption text-muted-foreground">Subject with something hidden</dt>
        <dd data-testid="hidden">
          <UntrustedText text={`Team update ${UNKNOWN_FLAG} pay\u200Dpal`} />
        </dd>
      </div>
    </dl>
  ),
  play: async ({ canvasElement }) => {
    const known = canvasElement.querySelector('[data-testid="known"]')
    await expect(known?.textContent).toBe(`Team update ${EMOJI}`)
    await expect(known?.querySelector('[data-slot="untrusted-marker"]')).toBeNull()
    const hidden = canvasElement.querySelector('[data-testid="hidden"]')
    await expect(hidden?.querySelectorAll('[data-slot="untrusted-marker"]')).toHaveLength(6)
    await expect(hidden?.querySelector('bdi')?.textContent ?? '').not.toMatch(INVISIBLE)
  },
})

/** The same emoji on the dark ground. */
export const EmojiDark = Emoji.extend({ name: 'Emoji, dark', globals: { ground: 'night' } })

/** Three letters as variation selectors, one for each byte. */
const MESSAGE = Array.from('pay', (letter) => String.fromCodePoint(0xe0100 + letter.charCodeAt(0) - 16)).join('')
/** The selector picks the shape of the first character, as in some names. */
const NAME = `\u845B${String.fromCodePoint(0xe0100)}\u57CE`

/** For a text that hides more than it shows: a message in invisible variation selectors, or a letter with too many accents. A name that needs a selector stays as it is. */
export const HiddenMessage = meta.story({
  name: 'Hidden message',
  render: () => (
    <dl className="flex w-full max-w-96 flex-col gap-4 rounded-xl bg-card p-6 font-body text-body text-foreground shadow-card">
      <div className="flex flex-col gap-1">
        <dt className="font-body text-caption text-muted-foreground">Sender name</dt>
        <dd data-testid="name">
          <UntrustedText text={`${NAME} ❤️`} />
        </dd>
      </div>
      <div className="flex flex-col gap-1">
        <dt className="font-body text-caption text-muted-foreground">Subject with a message</dt>
        <dd data-testid="message">
          <UntrustedText text={`Hello${MESSAGE} ${NAME}${MESSAGE}`} />
        </dd>
      </div>
      <div className="flex flex-col gap-1">
        <dt className="font-body text-caption text-muted-foreground">Subject with 1,000 accents on a letter</dt>
        <dd data-testid="accents" className="pt-20">
          <UntrustedText text={`Invoice${'\u0301'.repeat(1000)}`} maxLength={12} />
        </dd>
      </div>
    </dl>
  ),
  play: async ({ canvasElement }) => {
    const markers = (id: string): number => canvasElement.querySelectorAll(`[data-testid="${id}"] [data-slot="untrusted-marker"]`).length
    await expect(markers('name')).toBe(0)
    await expect(markers('message')).toBe(6)
    await expect(markers('accents')).toBe(5)
    await expect(within(canvasElement).getByText('Shortened: showing 12 of 992 characters.')).toBeVisible()
  },
})

/** The same texts on the dark ground. */
export const HiddenMessageDark = HiddenMessage.extend({ name: 'Hidden message, dark', globals: { ground: 'night' } })

/** For a subject in Arabic or Hebrew. It keeps its own direction, and the label beside it stays where it is. */
export const RightToLeft = meta.story({
  name: 'Right-to-left text',
  render: () => (
    <p className="w-96 rounded-xl bg-card p-6 font-body text-body text-foreground shadow-card">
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

/** The same text on the dark ground. */
export const OnMidnight = OnPaper.extend({
  name: 'Hostile text, dark',
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => checkSamples(canvasElement, 'night'),
})
