import { UntrustedEmailAddress } from 'minerva-ui-lib/security'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Security/UntrustedEmailAddress',
  component: UntrustedEmailAddress,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

async function play({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> {
  const canvas = within(canvasElement)
  await expect(canvas.queryAllByRole('link')).toHaveLength(0)
  await expect(canvas.getByText('xn--exmple-4nf.com')).toBeVisible()
  await expect(canvas.getAllByText('International address, shown in its coded form (Punycode).')).toHaveLength(1)
  await expect(canvas.getByText('U+200B')).toBeVisible()
}

/** For the sender of a reported email. A look-alike domain is shown in its coded form, and a hidden character gets a marker. */
export const OnPaper = meta.story({
  name: 'Hostile addresses on Paper',
  globals: { ground: 'paper' },
  render: () => (
    <ul className="flex w-72 flex-col gap-6 rounded-xl bg-card p-6 text-card-foreground shadow-card-ring sm:w-96">
      <li className="flex flex-col gap-1">
        <span className="font-body text-caption text-muted-foreground">An ordinary address</span>
        <UntrustedEmailAddress address="service@parcel.example.com" className="text-label" />
      </li>
      <li className="flex flex-col gap-1">
        <span className="font-body text-caption text-muted-foreground">A Cyrillic letter in place of a Latin &quot;a&quot;</span>
        <UntrustedEmailAddress address={'support@ex\u0430mple.com'} className="text-label" />
      </li>
      <li className="flex flex-col gap-1">
        <span className="font-body text-caption text-muted-foreground">A zero-width space in the domain</span>
        <UntrustedEmailAddress address={'support@exam\u200Bple.com'} className="text-label" />
      </li>
    </ul>
  ),
  play,
})

/** Where space is short, such as in a list. Only the part before the @ is cut, never the domain. */
export const Shortened = meta.story({
  name: 'A long address',
  render: () => (
    <div className="w-72 rounded-xl bg-card p-6 text-card-foreground shadow-card-ring sm:w-96">
      <UntrustedEmailAddress address="your-parcel-is-waiting-please-confirm@parcel.example.com" maxLength={20} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('parcel.example.com')).toBeVisible()
    await expect(canvas.getByText(/^Shortened: showing 20 of/)).toBeVisible()
  },
})

/** The same addresses in the Inspect view, which is on Midnight. */
export const OnMidnight = OnPaper.extend({ name: 'Hostile addresses on Midnight', globals: { ground: 'night' } })
