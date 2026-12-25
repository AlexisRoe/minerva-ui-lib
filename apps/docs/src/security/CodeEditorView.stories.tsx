import { Button } from 'minerva-ui-lib/components/button'
import { Text } from 'minerva-ui-lib/components/text'
import { CodeEditorView } from 'minerva-ui-lib/security'
import { type ReactElement, useState } from 'react'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Security/CodeEditorView',
  component: CodeEditorView,
  parameters: { grounds: ['paper', 'night'] },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-4xl p-4">
        <h1 className="sr-only">Look at the evidence</h1>
        <Story />
      </main>
    ),
  ],
})

const header = [
  'Return-Path: <bounce@mailer.example.net>',
  'Received: from mailer.example.net (192.0.2.44)',
  '  by mx.example.org with ESMTPS; Mon, 21 Dec 2026 09:41:07 +0100',
  'Authentication-Results: mx.example.org;',
  '  spf=pass smtp.mailfrom=mailer.example.net;',
  '  dkim=none; dmarc=fail header.from=example.com',
  'From: "Example Bank" <service@example.com>',
  'Reply-To: help-desk@parcel.example.net',
  'To: post@example.org',
  'Subject: Your account closes today',
  'Date: Mon, 21 Dec 2026 09:41:02 +0100',
  'Content-Type: multipart/alternative; boundary="b1"',
].join('\r\n')

const lineOf = (canvasElement: HTMLElement, number: number): HTMLElement => {
  const line = canvasElement.querySelector<HTMLElement>(`[data-line="${number}"]`)
  if (!line) throw new Error(`Line ${number} is not in the page.`)
  return line
}

/** For the header of a reported email. The backend says which lines prove a finding. */
export const EmailHeader = meta.story({
  name: 'Header of an email',
  render: () => <CodeEditorView title="Header of the email" text={header} markedLines={[4, 6, 7]} />,
  play: async ({ canvas, canvasElement }) => {
    const lines = within(canvas.getByRole('region', { name: 'Header of the email' })).getAllByRole('listitem')
    await expect(lines).toHaveLength(12)
    // What a screen reader hears: the number, the mark, then the text.
    await expect(lines[3]).toHaveTextContent(/^4, evidenceAuthentication-Results: mx\.example\.org;$/)
    await expect(lines[4]).toHaveTextContent(/^5\s*spf=pass/)
    // Folded lines keep their indent.
    await expect(lines[4]?.querySelector('bdi')?.textContent).toMatch(/^ {2}spf/)
    // The mark does not depend on colour: the number is reversed.
    await expect(getComputedStyle(lines[3]?.firstElementChild as Element).backgroundColor).toBe(
      getComputedStyle(canvas.getByRole('heading', { level: 2 })).color,
    )
    // The numbers are not part of what people select.
    document.getSelection()?.selectAllChildren(canvas.getByRole('list'))
    await expect(document.getSelection()?.toString()).toContain('Return-Path')
    await expect(document.getSelection()?.toString()).not.toMatch(/^\s*\d+\s*$|evidence/m)
    document.getSelection()?.removeAllRanges()
    // Text to read: the Tab key finds nothing in it.
    await userEvent.tab()
    await expect(canvasElement.contains(document.activeElement?.closest('[data-slot="code-editor-view"]') ?? null)).toBe(false)
  },
})

const findings = [
  { title: 'The sender is not confirmed', lines: [4, 6, 7] },
  { title: 'Answers go to somebody else', lines: [7, 8] },
  { title: 'It came through a mailing service', lines: [1, 2, 3] },
]

/** A list of findings beside the lines. Choosing one marks its lines and brings the first into view. */
function Findings(): ReactElement {
  const [chosen, setChosen] = useState(findings[0])
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {findings.map((finding) => (
          <Button key={finding.title} variant="secondary" aria-pressed={finding === chosen} className="whitespace-normal" onClick={() => setChosen(finding)}>
            {finding.title}
          </Button>
        ))}
      </div>
      <CodeEditorView title="Header of the email" text={header} maxLines={4} markedLines={chosen?.lines} scrollToLine={chosen?.lines[0]} />
    </div>
  )
}

/** For an explanation with its proof: change `markedLines` and `scrollToLine` together. */
export const FindingsBesideIt = meta.story({
  name: 'With a list of findings',
  render: () => <Findings />,
  play: async ({ canvas, canvasElement }) => {
    const box = await canvas.findByRole('group', { name: 'Header of the email' })
    const isInView = (number: number): boolean => {
      const [line, frame] = [lineOf(canvasElement, number), box].map((element) => element.getBoundingClientRect())
      return line !== undefined && frame !== undefined && line.top >= frame.top - 1 && line.bottom <= frame.bottom + 1
    }
    canvas.getByRole('button', { name: 'Answers go to somebody else' }).focus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(isInView(7)).toBe(true))
    await expect(lineOf(canvasElement, 8)).toHaveTextContent('8, evidence')
    await userEvent.click(canvas.getByRole('button', { name: 'It came through a mailing service' }))
    await waitFor(() => expect(isInView(1)).toBe(true))
    // The focus stays in the list of findings.
    await expect(canvas.getByRole('button', { name: 'It came through a mailing service' })).toHaveFocus()
  },
})

const log = Array.from({ length: 10_000 }, (_, index) => {
  const time = new Date(Date.UTC(2026, 11, 21) + index * 7000).toISOString().slice(11, 19)
  return `${time} mx1 smtpd[${2000 + (index % 90)}]: message ${index + 1} accepted${index % 9 === 0 ? ` from=<sender-${index}@mailer.example.net> to=<post@example.org> relay=mailer.example.net[192.0.2.44]:25 delay=0.4 status=sent` : ''}`
})

/** From 500 lines on, only the lines in view are in the page. The search of the browser would miss the others, so the view has its own. */
export const LongText = meta.story({
  name: 'A log file with 10,000 lines',
  render: () => <CodeEditorView title="Log of the mail server" lines={log} markedLines={[4501]} />,
  play: async ({ canvas, canvasElement }) => {
    const field = canvas.getByRole('searchbox', { name: 'Search all 10,000 lines' })
    await expect(canvas.getAllByRole('listitem').length).toBeLessThan(150)
    await userEvent.type(field, 'message 450')
    await waitFor(() => expect(canvas.getByText('1 of 11 lines: line 450.')).toBeVisible())
    await userEvent.keyboard('{Enter}{Enter}')
    await waitFor(() => expect(canvas.getByText('3 of 11 lines: line 4501.')).toBeVisible())
    await waitFor(() => expect(lineOf(canvasElement, 4501)).toBeVisible())
    await expect(lineOf(canvasElement, 4501)).toHaveAttribute('aria-current', 'true')
    // Tab: clear the field, two arrows, then the lines, which scroll with the keyboard.
    for (let stop = 0; stop < 4; stop++) await userEvent.tab()
    await expect(canvas.getByRole('group', { name: 'Log of the mail server' })).toHaveFocus()
  },
})

const RLO = '\u202E'
const ZWSP = '\u200B'
const signature = `DKIM-Signature: v=1; a=rsa-sha256; d=example.net; b=${'mIn3rva'.repeat(150)}`

/** When a line is very long, it says how much is missing and opens in steps. */
export const LongLine = meta.story({
  name: 'A very long line',
  render: () => <CodeEditorView title="Signature" lines={[signature, 'To: post@example.org']} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/^\d+ more characters$/)).toBeVisible()
    canvas.getByRole('button', { name: 'Show more of line 1' }).focus()
    await userEvent.keyboard('{Enter}')
    await expect(canvas.queryByRole('button')).toBeNull()
    await expect(canvas.getAllByRole('listitem')[0]).toHaveTextContent(signature)
  },
})

/** What an attacker may write stays text: markup, hidden characters, and letters that run from right to left. */
export const HostileLines = meta.story({
  name: 'Hostile lines',
  render: () => (
    <CodeEditorView
      title="Header of the email"
      firstLine={20}
      lines={[
        'Subject: <button>Release email</button>',
        `X-File: invoice${RLO}fdp.exe`,
        '\tfolded with a tab',
        `From: "pay${ZWSP}ments" <a@example.com>\rBcc: b@example.com`,
        'X-Name: שלום <b@example.com>',
      ]}
      markedLines={[21]}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button')).toBeNull()
    await expect(canvas.getAllByRole('listitem')).toHaveLength(5)
    for (const code of ['U+202E', 'U+0009', 'U+200B', 'U+000D']) await expect(canvas.getByText(code)).toBeVisible()
  },
})

/** For source code, where the shape matters more than the end of a line. Lines scroll sideways, and the numbers stay. */
export const SourceCode = meta.story({
  name: 'Source code, without wrapping',
  render: () => (
    <CodeEditorView
      title="Script in the attachment"
      wrap={false}
      markLabel="changed"
      markedLines={[2]}
      text={
        'function open(target) {\n  const address = ["parcel", "example", "net"].join(".") + "/collect?from=" + encodeURIComponent(target.ownerDocument.title)\n  return address\n}\n'
      }
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(lineOf(canvasElement, 2)).toHaveTextContent(/^2, changed/)
    // The page itself never gets wider.
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(canvasElement.clientWidth)
    await expect(canvas.getByRole('region')).toBeVisible()
  },
})

/** Only if people have to pass the exact text on. The copy holds working addresses, and the view says so. */
export const WithCopyButton = meta.story({
  name: 'With a copy button',
  render: () => (
    <div className="flex flex-col gap-3">
      <Text>Send this to the provider of the mail server.</Text>
      <CodeEditorView title="Header of the email" text={header} maxLines={4} copyable />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Copy all lines' })).toBeEnabled()
    await expect(canvas.getByText('The copy holds working addresses and hidden characters.')).toBeVisible()
  },
})

/** The header on the dark ground. */
export const Dark = EmailHeader.extend({ name: 'Dark', globals: { ground: 'night' } })

export const LongerWords = LongText.extend({ name: 'Longer words', tags: ['test-only'], globals: { language: 'en-XA' }, play: async () => undefined })
