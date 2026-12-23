import { UntrustedUrl } from 'minerva-ui-lib/security'
import { expect, spyOn, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Security/UntrustedUrl',
  component: UntrustedUrl,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

/** Invented links from a hostile email (spec 10.1). */
const samples = [
  { label: 'Look-alike host: a Cyrillic "а" in place of a Latin "a"', url: 'https://pаypal.example.com/signin' },
  { label: 'Text before @ that looks like the host', url: 'https://login.example.com@evil.example/reset?user=4711' },
  { label: 'Not a web address', url: 'javascript:alert(document.domain)' },
] as const

function Samples() {
  return (
    <ul className="flex w-96 flex-col gap-6 rounded-xl bg-card p-6 shadow-card-ring">
      {samples.map((sample) => (
        <li key={sample.url} className="flex flex-col gap-1">
          <span className="font-body text-caption text-muted-foreground">{sample.label}</span>
          <UntrustedUrl url={sample.url} className="text-label" />
        </li>
      ))}
    </ul>
  )
}

async function checkSamples(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  // Addresses from an email never become links.
  await expect(canvas.queryAllByRole('link')).toHaveLength(0)
  await expect(canvas.getByText('xn--pypal-4ve.example.com')).toBeVisible()
  await expect(canvas.getByText('This name mixes alphabets: Latin and Cyrillic.')).toBeVisible()
  await expect(canvas.getByText('evil.example')).toBeVisible()
  await expect(canvas.getByText('The text before “@” is not the address. The address is evil.example.')).toBeVisible()
  await expect(canvas.getByText('javascript:alert(document.domain)')).toBeVisible()
  // Only addresses with a host get a copy button.
  await expect(canvas.getAllByRole('button', { name: 'Copy address' })).toHaveLength(2)
}

/** On the ringed card on Paper. */
export const OnPaper = meta.story({
  name: 'Hostile links on Paper',
  globals: { ground: 'paper' },
  render: () => <Samples />,
  play: async ({ canvasElement }) => checkSamples(canvasElement),
})

/** On Night Card, as in the Inspect view. */
export const OnMidnight = meta.story({
  name: 'Hostile links on Midnight',
  globals: { ground: 'night' },
  render: () => <Samples />,
  play: async ({ canvasElement }) => checkSamples(canvasElement),
})

/** The copy button is reached with Tab and copies the defanged form, then says so. */
export const CopyDefanged = meta.story({
  name: 'Copy a defanged address',
  args: { url: 'https://login.example.com/reset' },
  render: (args) => (
    <div className="w-96 rounded-xl bg-card p-6 shadow-card-ring">
      <UntrustedUrl {...args} />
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
  args: { url: 'https://login.example.com/reset' },
  render: (args) => (
    <div className="w-96 rounded-xl bg-card p-6 shadow-card-ring">
      <UntrustedUrl {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const writeText = spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('Denied'))
    try {
      const canvas = within(canvasElement)
      await userEvent.click(canvas.getByRole('button', { name: 'Copy address' }))
      await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('Could not copy. Select the address and copy it by hand.'))
    } finally {
      writeText.mockRestore()
    }
  },
})
