import { Code } from 'minerva-ui-lib/components/code'
import { Field, FieldDescription, FieldLabel } from 'minerva-ui-lib/components/field'
import { FileInput } from 'minerva-ui-lib/components/file-input'
import { type ByteSource, fromBlob, HexView } from 'minerva-ui-lib/security'
import { useMemo, useState } from 'react'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Security/HexView',
  component: HexView,
  parameters: { grounds: ['light', 'dark'] },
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

const GB = 1024 ** 3
/** A page of an invented file: the start of a program, then rows that differ. */
const pageOf = (offset: number, length: number): Uint8Array =>
  Uint8Array.from({ length }, (_, index) => program[offset + index] || ((offset + index) % 16 < 4 ? Math.floor((offset + index) / 16) % 256 : 0))
/** Gives any page of a disk image, as a backend would. An app keeps such an object outside its components, or in `useMemo`. */
const image: ByteSource = { size: 4.7 * 10 ** 9, read: async (offset, length) => pageOf(offset, length) }
const endless: ByteSource = { size: GB, read: () => new Promise(() => undefined) }
const ofLength = (change: number): ByteSource => ({ size: GB, read: async (offset, length) => pageOf(offset, length + change) })
const [tooShort, tooLong] = [ofLength(-56), ofLength(1)]
const log = new TextEncoder().encode('2026-12-26 09:14:02 scan started\n2026-12-26 09:14:03 one file checked\n'.repeat(6))
const unknown: ByteSource = { read: async (offset, length) => log.slice(offset, offset + length) }
/** Fails the first time it is asked for the second page. */
const unsteady = (): ByteSource => {
  let failed = false
  return {
    size: GB,
    read: async (offset, length) => {
      if (offset > 0 && !failed) {
        failed = true
        throw new Error('No connection')
      }
      return pageOf(offset, length)
    },
  }
}

const cellOf = (canvasElement: HTMLElement, offset: number): HTMLElement => {
  const cell = canvasElement.querySelector<HTMLElement>(`td[data-offset="${offset}"]`)
  if (!cell) throw new Error(`Byte ${offset} is not in the page.`)
  return cell
}

/** For an attachment whose name says something else than its bytes. The first two bytes are those of a Windows program. */
export const Attachment = meta.story({
  name: 'Attachment',
  render: () => <HexView fileName="invoice.pdf" bytes={program} />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('region', { name: 'invoice.pdf' })).toBeVisible()
    await expect(canvas.getByText('2.4 MB, bytes 0 to 255 shown')).toBeVisible()
    await expect(canvas.getAllByRole('gridcell')).toHaveLength(256)
    // What a screen reader hears.
    await expect(cellOf(canvasElement, 0)).toHaveAccessibleName('4D, character M, offset 0x00000000')
    await expect(cellOf(canvasElement, 2)).toHaveAccessibleName('90, not printable, offset 0x00000002')
    // One stop for Tab, then the arrow keys.
    await userEvent.tab()
    await expect(cellOf(canvasElement, 0)).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    await expect(cellOf(canvasElement, 1)).toHaveFocus()
    // One session, which remembers that Shift is held.
    const user = userEvent.setup()
    await user.keyboard('{Shift>}')
    await user.keyboard('{ArrowLeft}')
    await user.keyboard('{/Shift}')
    await waitFor(() => expect(canvas.getByText(/2 bytes chosen: 4D 5A/)).toBeVisible())
    await expect(cellOf(canvasElement, 0)).toHaveFocus()
    await expect(cellOf(canvasElement, 1)).toHaveAttribute('aria-selected', 'true')
  },
})

/** When your backend found out what the bytes are. One sentence says what that means, and the marks show the proof. */
export const MarkedBytes = meta.story({
  name: 'Marked bytes',
  render: () => (
    <div className="flex flex-col gap-4">
      <p>
        This file is named like a PDF, but it is a Windows program. A PDF starts with <Code>25 50 44 46</Code>, this file with <Code>4D 5A</Code>.
      </p>
      <HexView
        fileName="invoice.pdf"
        bytes={program}
        markedRanges={[
          { offset: 0, length: 2, label: 'Signature of a Windows program' },
          { offset: 64, length: 39, label: 'Message of a Windows program' },
        ]}
      />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText('This file is named like a PDF', { exact: false })).toBeVisible()
    const marks = within(canvas.getByRole('list', { name: 'Marked bytes' }))
    await expect(marks.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Signature of a Windows program, offset 0x00000000 to 0x00000001',
      'Message of a Windows program, offset 0x00000040 to 0x00000066',
    ])
    await expect(cellOf(canvasElement, 0)).toHaveAccessibleName('4D, character M, offset 0x00000000, Signature of a Windows program')
    await expect(cellOf(canvasElement, 2)).toHaveAccessibleName('90, not printable, offset 0x00000002')
    await expect(canvasElement.querySelectorAll('td[data-marked]')).toHaveLength(41)
  },
})

/** The same on the dark ground. */
export const MarkedBytesDark = MarkedBytes.extend({ name: 'Marked bytes, dark', globals: { ground: 'dark' } })

/** When people choose bytes, some of them marked. A byte that is both is reversed and keeps its line. */
export const MarkedAndChosen = meta.story({
  name: 'Marked and chosen',
  render: () => (
    <HexView
      fileName="offer.pdf"
      bytes={pdf}
      markedRanges={[
        { offset: 0, length: 8, label: 'File signature' },
        { offset: 5, length: 3, label: 'Version of the format' },
        { offset: 48, length: 17, label: 'Something that happens when the file is opened' },
      ]}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(cellOf(canvasElement, 5)).toHaveAccessibleName('31, character 1, offset 0x00000005, File signature, Version of the format')
    // One session, which remembers that Shift is held.
    const user = userEvent.setup()
    await user.click(cellOf(canvasElement, 4))
    await user.keyboard('{Shift>}')
    await user.click(cellOf(canvasElement, 11))
    await user.keyboard('{/Shift}')
    await waitFor(() => expect(canvas.getByText(/8 bytes chosen:/)).toBeVisible())
    const looks = [0, 4, 11, 12].map((offset) => {
      const cell = cellOf(canvasElement, offset)
      return `${getComputedStyle(cell).backgroundColor} ${getComputedStyle(cell, '::after').borderBottomWidth}`
    })
    await expect(new Set(looks).size).toBe(4)
  },
})

export const MarkedAndChosenDark = MarkedAndChosen.extend({ name: 'Marked and chosen, dark', tags: ['test-only'], globals: { ground: 'dark' } })

/** For a small file, which is shown whole. */
export const Small = meta.story({
  name: 'Small file',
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

/** For a file that is too large to load whole. In your app, `fromUrl` asks your backend for one page at a time, also beyond 4 GB. */
export const LargeFile = meta.story({
  name: 'Large file',
  render: () => <HexView fileName="backup.iso" source={image} />,
  play: async ({ canvas, canvasElement }) => {
    await expect(await canvas.findByText('4.7 GB, bytes 0 to 255 shown')).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Go to previous page' })).toHaveAttribute('aria-disabled', 'true')
    const field = canvas.getByRole('textbox', { name: 'Go to offset' })
    await userEvent.type(field, '0x100000010')
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(cellOf(canvasElement, 0x100000010)).toHaveFocus())
    await expect(cellOf(canvasElement, 0x100000010)).toHaveAccessibleName('01, not printable, offset 0x100000010')
    await userEvent.keyboard('{PageDown}')
    await waitFor(() => expect(cellOf(canvasElement, 0x100000110)).toHaveFocus())
    await userEvent.clear(field)
    await userEvent.type(field, '4700000000{Enter}')
    await expect(field).toBeInvalid()
    await expect(field).toHaveAccessibleDescription('Check this: This file has no such offset. Write one such as 16 or 0x10.')
  },
})

/** For a file on the device, such as a saved attachment. Only the page in view is read, and nothing is sent anywhere. */
export const OnTheDevice = meta.story({
  name: 'File on the device',
  render: function Render() {
    const [file, setFile] = useState<File>()
    const source = useMemo(() => file && fromBlob(file), [file])
    return (
      <div className="flex flex-col gap-6">
        <Field>
          <FieldLabel>Attachment</FieldLabel>
          <FileInput onChange={(event) => setFile(event.target.files?.[0])} />
          <FieldDescription>The file stays on your device.</FieldDescription>
        </Field>
        {file && source && <HexView fileName={file.name} source={source} />}
      </div>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    await userEvent.upload(canvas.getByLabelText('Attachment'), new File([program], 'invoice.pdf'))
    await expect(await canvas.findByText('2.4 MB, bytes 0 to 255 shown')).toBeVisible()
    await expect(cellOf(canvasElement, 0)).toHaveAccessibleName('4D, character M, offset 0x00000000')
    await userEvent.click(canvas.getByRole('button', { name: 'Go to next page' }))
    await expect(await canvas.findByText('2.4 MB, bytes 256 to 511 shown')).toBeVisible()
  },
})

/** For a place your backend found something at. The view opens there. Say above it what it is, or mark the bytes. */
export const AtAPlace = meta.story({
  name: 'At a place',
  render: () => <HexView fileName="backup.iso" source={image} scrollToOffset={0x8001} />,
  play: async ({ canvas, canvasElement }) => {
    await expect(await canvas.findByText('4.7 GB, bytes 32,768 to 33,023 shown')).toBeVisible()
    await userEvent.tab()
    await expect(cellOf(canvasElement, 0x8001)).toHaveFocus()
  },
})

/** While your backend answers. The rows stay, so nothing jumps. */
export const Loading = meta.story({
  name: 'Loading',
  render: () => <HexView fileName="backup.iso" source={endless} />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('grid')).toHaveAttribute('aria-busy', 'true')
    await expect(cellOf(canvasElement, 0)).toHaveAccessibleName('Loading, offset 0x00000000')
  },
})

/** When a page does not arrive. People can ask for it again, or go to another one. */
export const Failed = meta.story({
  name: 'Page that failed',
  render: function Render() {
    const [source] = useState(unsteady)
    return <HexView fileName="backup.iso" source={source} />
  },
  play: async ({ canvas, canvasElement }) => {
    await canvas.findByText('1.1 GB, bytes 0 to 255 shown')
    await userEvent.tab()
    await userEvent.keyboard('{PageDown}')
    const again = await canvas.findByRole('button', { name: 'Try again' })
    await waitFor(() => expect(again).toHaveFocus())
    await expect(canvas.getByRole('status')).toHaveTextContent('These bytes could not be loaded.')
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(canvas.getByText('1.1 GB, bytes 256 to 511 shown')).toBeVisible())
    await expect(cellOf(canvasElement, 256)).toHaveFocus()
    await userEvent.click(canvas.getByRole('button', { name: 'Go to previous page' }))
  },
})

const refused = async ({
  canvas,
}: {
  canvas: { findByRole: (role: string, options: { name: string }) => Promise<HTMLElement>; queryByRole: (role: string) => HTMLElement | null }
}) => {
  await expect(await canvas.findByRole('button', { name: 'Try again' })).toBeVisible()
  await expect(canvas.queryByRole('grid')).toBeNull()
}

/** When fewer bytes arrive than the file has at that place. They are not shown, because nobody could tell which are missing. */
export const ShortAnswer = meta.story({ name: 'Too short answer', render: () => <HexView fileName="backup.iso" source={tooShort} />, play: refused })

/** When more bytes arrive than were asked for, such as the whole file. They are not shown. */
export const LongAnswer = meta.story({ name: 'Too long answer', render: () => <HexView fileName="backup.iso" source={tooLong} />, play: refused })

/** When your backend does not know the size. The file ends with the first page that is not full. */
export const UnknownSize = meta.story({
  name: 'Unknown size',
  render: () => <HexView fileName="scan.log" source={unknown} />,
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('bytes 0 to 255 shown')).toBeVisible()
    await expect(canvas.getByRole('grid')).toHaveAttribute('aria-rowcount', '-1')
    await userEvent.click(canvas.getByRole('button', { name: 'Go to next page' }))
    await expect(await canvas.findByText(`${log.length} bytes, bytes 256 to ${log.length - 1} shown`)).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Go to next page' })).toHaveAttribute('aria-disabled', 'true')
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
    <HexView fileName={`invoice${RLO}fdp.exe`} bytes={new TextEncoder().encode('<button>Release email</button><a href="https://example.com">Open</a>')} />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('U+202E')).toBeVisible()
    await expect(canvas.queryByRole('link')).toBeNull()
    await expect(canvas.queryByRole('button')).toBeNull()
  },
})

/** The same attachment on the dark ground. */
export const Dark = Attachment.extend({ name: 'Dark', globals: { ground: 'dark' } })

export const LongerWords = Attachment.extend({ name: 'Longer words', tags: ['test-only'], globals: { language: 'en-XA' }, play: async () => undefined })
