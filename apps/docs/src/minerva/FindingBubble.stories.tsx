import { FindingBubble } from 'minerva-ui-lib/night/finding-bubble'
import { expect, mocked } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({
  title: 'Minerva/FindingBubble',
  component: FindingBubble,
  parameters: { layout: 'centered', grounds: ['night'] },
})

export const OnMidnight = meta.story({
  name: 'On Midnight',
  globals: { ground: 'night' },
  render: () => (
    <ul className="flex w-72 list-none flex-col gap-3 rounded-xl bg-card p-6 sm:w-96">
      <li>
        <FindingBubble
          label="Sender"
          finding="The display name says your bank, but the address belongs to another domain."
          detail="From: service@parcel.example.com"
        />
      </li>
      <li>
        <FindingBubble label="Attachment" finding="There is no attachment." />
      </li>
    </ul>
  ),
  play: async ({ canvas, canvasElement }) => {
    const bubble = slot(canvasElement, 'finding-bubble')
    await expectMeasures(bubble, { fill: '#1D1C3C', padding: '12px', radius: '12px', shadow: 'none', ink: 'rgba(255, 255, 255, 0.7)' })
    await expectMeasures(slot(canvasElement, 'finding-bubble-label'), { type: '14px / 600 / 16.8px / normal', ink: '#FFFFFF' })
    await expectMeasures(slot(canvasElement, 'code'), { type: '14px / 600 / 14px / normal', family: 'Roboto Mono' })
    // What was checked, the finding, then the detail.
    await expect([...(bubble?.children ?? [])].map((part) => part.getAttribute('data-slot'))).toEqual([
      'finding-bubble-label',
      'finding-bubble-finding',
      'finding-bubble-detail',
    ])
    await expect(canvas.getAllByRole('listitem')).toHaveLength(2)
  },
})

const hostileDetail = `invoice\u202Efdp.exe ${'<img src=x>'}`

/** A finding quotes the email, so its text is untrusted too. */
export const HostileDetail = meta.story({
  name: 'Hostile detail',
  globals: { ground: 'night' },
  render: () => <FindingBubble className="w-72" label="Attachment" finding="The file name hides its real ending." detail={hostileDetail} />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText('U+202E')).toBeVisible()
    await expect(canvasElement.querySelector('img')).toBeNull()
  },
})

/** Text without a space breaks, also in a grid, which would otherwise grow with it. */
export const LongDetail = meta.story({
  name: 'Long detail at 320px',
  parameters: { layout: 'fullscreen' },
  globals: { ground: 'night', viewport: { value: 'w320', isRotated: false } },
  render: () => (
    <div className="grid p-4">
      <FindingBubble label="Links" finding={'long'.repeat(20)} detail={`https://${'long.'.repeat(20)}example.com`} />
    </div>
  ),
  play: async () => {
    await expect(window.innerWidth).toBe(320)
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  },
})

/** In development, the console says so when the ground is wrong. */
export const WrongGround = meta.story({
  name: 'On Paper it logs an error',
  tags: ['!autodocs', '!dev'],
  globals: { ground: 'night' },
  render: () => (
    <div data-ground="paper" className="bg-background">
      <FindingBubble className="text-foreground" label="Sender" finding="Shown on the wrong ground." />
    </div>
  ),
  play: async () => {
    await expect(console.error).toHaveBeenCalledWith(expect.stringContaining('FindingBubble belongs on Midnight'))
    mocked(console.error).mockClear()
  },
})
