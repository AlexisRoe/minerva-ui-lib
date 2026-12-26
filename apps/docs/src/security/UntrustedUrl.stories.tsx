import { UntrustedUrl } from 'minerva-ui-lib/security'
import { expect, spyOn, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Security/UntrustedUrl',
  component: UntrustedUrl,
  parameters: { layout: 'centered', grounds: ['light', 'dark'] },
})

async function checkSamples(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  // Addresses from an email never become links.
  await expect(canvas.queryAllByRole('link')).toHaveLength(0)
  await expect(canvas.getByText('xn--pypal-4ve.example.com')).toBeVisible()
  await expect(canvas.getByText('International address, shown in its coded form (Punycode).')).toBeVisible()
  await expect(canvas.getByText('evil.example')).toBeVisible()
  await expect(canvas.getByText('javascript:alert(document.domain)')).toBeVisible()
  // Only addresses with a host get a copy button.
  await expect(canvas.getAllByRole('button', { name: 'Copy address' })).toHaveLength(2)
}

/** For the links of a reported email. The host the browser would really visit stands out, whatever the rest pretends. */
export const OnPaper = meta.story({
  name: 'Hostile links, light',
  globals: { ground: 'light' },
  render: () => (
    <ul className="flex w-96 flex-col gap-6 rounded-xl bg-card p-6 shadow-card">
      <li className="flex flex-col gap-1">
        <span className="font-body text-caption text-muted-foreground">A Cyrillic letter in place of a Latin &quot;a&quot;</span>
        <UntrustedUrl url={'https://p\u0430ypal.example.com/signin'} className="text-label" />
      </li>
      <li className="flex flex-col gap-1">
        <span className="font-body text-caption text-muted-foreground">Text before @ that looks like the host</span>
        <UntrustedUrl url="https://login.example.com@evil.example/reset?user=4711" className="text-label" />
      </li>
      <li className="flex flex-col gap-1">
        <span className="font-body text-caption text-muted-foreground">Not a web address</span>
        <UntrustedUrl url="javascript:alert(document.domain)" className="text-label" />
      </li>
    </ul>
  ),
  play: async ({ canvasElement }) => checkSamples(canvasElement),
})

/** When the address held characters nobody sees. The browser drops them, so the address stands here without them, and a note says so. */
export const HiddenCharacters = meta.story({
  name: 'Hidden characters left out',
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 shadow-card">
      <UntrustedUrl url={'https://par\u200Bcel.example.com/track/4711'} />
    </div>
  ),
  play: async ({ canvas }) => {
    const host = canvas.getByText('parcel.example.com')
    const note = canvas.getByText('This address contained hidden characters. They are left out here.')
    await expect(note).toBeVisible()
    // Screen readers read in this order: the address, the note, the button.
    await expect(host.compareDocumentPosition(note) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    await expect(note.compareDocumentPosition(canvas.getByRole('button')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    await expect(note.closest('[aria-hidden]')).toBeNull()
  },
})

/** In a dense table, or where nobody passes the address on. */
export const WithoutCopy = meta.story({
  name: 'Without the copy button',
  render: () => (
    <div className="w-96 rounded-xl bg-card p-6 shadow-card">
      <UntrustedUrl url="https://parcel.example.com/track/4711" copyable={false} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('parcel.example.com')).toBeVisible()
    await expect(canvas.queryByRole('button')).toBeNull()
  },
})

/** For a ticket or a chat. The button copies a form that does not open as a link, and says so. */
export const CopyDefanged = meta.story({
  name: 'Copy a defanged address',
  render: () => (
    <div className="w-96 rounded-xl bg-card p-6 shadow-card">
      <UntrustedUrl url="https://login.example.com/reset" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const writeText = spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined)
    try {
      const canvas = within(canvasElement)
      await userEvent.tab()
      await expect(canvas.getByRole('button', { name: 'Copy address' })).toHaveFocus()
      await userEvent.keyboard('{Enter}')
      await expect(writeText).toHaveBeenCalledWith('hxxps://login[.]example[.]com/reset')
      await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('Copied in a form that does not open as a link.'))
    } finally {
      writeText.mockRestore()
    }
  },
})

/** When the browser refuses the clipboard, the component says what to do instead. */
export const CopyRefused = meta.story({
  name: 'Copy refused by the browser',
  tags: ['test-only'],
  render: () => (
    <div className="w-96 rounded-xl bg-card p-6 shadow-card">
      <UntrustedUrl url="https://login.example.com/reset" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const writeText = spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('Denied'))
    try {
      const canvas = within(canvasElement)
      await userEvent.click(canvas.getByRole('button', { name: 'Copy address' }))
      await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('Could not copy. Copy the address below by hand.'))
      await expect(canvas.getByRole('textbox')).toHaveValue('hxxps://login[.]example[.]com/reset')
    } finally {
      writeText.mockRestore()
    }
  },
})

/** The same links on the dark ground. */
export const OnMidnight = OnPaper.extend({ name: 'Hostile links, dark', globals: { ground: 'dark' } })

/** The note about hidden characters on the dark ground. */
export const HiddenCharactersDark = HiddenCharacters.extend({ name: 'Hidden characters left out, dark', globals: { ground: 'dark' } })
