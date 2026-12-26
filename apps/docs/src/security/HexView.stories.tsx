import { HexView } from 'minerva-ui-lib/security'
import { expect, userEvent, waitFor } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Security/HexView',
  component: HexView,
  parameters: { grounds: ['paper', 'night'] },
  decorators: [
    (Story) => (
      <main className="mx-auto max-w-4xl p-4">
        <h1 className="sr-only">Look at the attachment</h1>
        <Story />
      </main>
    ),
  ],
})

/** The start of a Windows program, invented from the parts of the format that everybody knows. Nothing in it can run. */
const start = [
  '4D 5A 90 00 03 00 00 00 04 00 00 00 FF FF 00 00',
  'B8 00 00 00 00 00 00 00 40 00 00 00 00 00 00 00',
  '00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00',
  '00 00 00 00 00 00 00 00 00 00 00 00 80 00 00 00',
]
  .join(' ')
  .split(' ')
  .map((value) => Number.parseInt(value, 16))
const message = [...new TextEncoder().encode('This program cannot be run in DOS mode.\r\r\n$')]
/** 2.4 MB, of which only the first bytes are anything but zero. */
const program = new Uint8Array(2_400_000)
program.set([...start, ...message])

const pdf = new TextEncoder().encode(
  '%PDF-1.7\n1 0 obj << /Type /Catalog /Pages 2 0 R /OpenAction 5 0 R >>\nendobj\n5 0 obj << /S /URI /URI (example.com) >>\n',
)

const cellOf = (canvasElement: HTMLElement, offset: number): HTMLElement => {
  const cell = canvasElement.querySelector<HTMLElement>(`td[data-offset="${offset}"]`)
  if (!cell) throw new Error(`Byte ${offset} is not in the page.`)
  return cell
}

/** For an attachment whose name says something else than its bytes. The backend found the signature, and the bytes are the proof. */
export const Attachment = meta.story({
  name: 'Attachment with a finding',
  render: () => <HexView fileName="invoice.pdf" bytes={program} markedRanges={[{ offset: 0, length: 2, label: 'Signature of a Windows program' }]} />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('region', { name: 'invoice.pdf' })).toBeVisible()
    await expect(canvas.getByText('2.4 MB, bytes 0 to 255 shown')).toBeVisible()
    await expect(canvas.getAllByRole('gridcell')).toHaveLength(256)
    // What a screen reader hears.
    await expect(cellOf(canvasElement, 0)).toHaveAccessibleName('4D, character M, offset 0x00000000, Signature of a Windows program')
    await expect(cellOf(canvasElement, 2)).toHaveAccessibleName('90, not printable, offset 0x00000002')
    // One stop for Tab, then the arrow keys.
    await userEvent.tab()
    await expect(cellOf(canvasElement, 0)).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    await expect(cellOf(canvasElement, 1)).toHaveFocus()
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Show: Signature of a Windows program' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(canvas.getByText(/2 bytes chosen: 4D 5A/)).toBeVisible())
    await expect(cellOf(canvasElement, 0)).toHaveFocus()
    await expect(cellOf(canvasElement, 1)).toHaveAttribute('aria-selected', 'true')
  },
})

/** For a small file without a finding. No mark does not mean that a file is safe. */
export const WithoutFinding = meta.story({
  name: 'Small file, nothing found',
  render: () => <HexView fileName="offer.pdf" bytes={pdf} />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText(`${pdf.length} bytes`)).toBeVisible()
    // One session, which remembers that Shift is held.
    const user = userEvent.setup()
    await user.click(cellOf(canvasElement, 0))
    await user.keyboard('{Shift>}')
    await user.click(cellOf(canvasElement, 4))
    await user.keyboard('{/Shift}')
    await waitFor(() => expect(canvas.getByText(/5 bytes chosen: 25 50 44 46 2D/)).toBeVisible())
    await expect(canvas.queryByRole('button')).toBeNull()
  },
})

/** When the attachment has no content at all. */
export const EmptyFile = meta.story({
  name: 'Empty file',
  render: () => <HexView fileName="scan.pdf" bytes={new Uint8Array()} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText('This file is empty.')).toBeVisible()
    await expect(canvas.queryByRole('grid')).toBeNull()
  },
})

const RLO = '\u202E'

/** What an attacker may write stays text: markup in the bytes, and a name that pretends to end in "pdf". */
export const Hostile = meta.story({
  name: 'Hostile name and bytes',
  render: () => (
    <HexView
      fileName={`invoice${RLO}fdp.exe`}
      bytes={new TextEncoder().encode('<button>Release email</button><a href="https://example.com">Open</a>')}
      markedRanges={[
        { offset: 0, length: 8, label: 'A button' },
        { offset: 30, length: 30, label: 'A link' },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('U+202E')).toBeVisible()
    await expect(canvas.queryByRole('link')).toBeNull()
    // The only buttons are those of the view.
    await expect(canvas.getAllByRole('button').map((button) => button.textContent)).toEqual(['Show', 'Show'])
  },
})

/** The same attachment on the dark ground. */
export const Dark = Attachment.extend({ name: 'Dark', globals: { ground: 'night' } })

export const LongerWords = Attachment.extend({ name: 'Longer words', tags: ['test-only'], globals: { language: 'en-XA' }, play: async () => undefined })
