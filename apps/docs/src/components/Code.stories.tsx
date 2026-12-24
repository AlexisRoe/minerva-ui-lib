import { Code } from 'minerva-ui-lib/components/code'
import { Text } from 'minerva-ui-lib/components/text'
import { UntrustedText } from 'minerva-ui-lib/security'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Code',
  component: Code,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

/** Monospaced, and a long value breaks instead of leaving its box. */
async function check(canvasElement: HTMLElement): Promise<void> {
  const canvas = within(canvasElement)
  await expect(getComputedStyle(canvas.getByText('Reply-To')).fontFamily).toContain('Roboto Mono')
  const long = canvas.getByText(/^mail-relay/)
  await expect(long.getClientRects().length).toBeGreaterThan(1)
  await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(canvasElement.clientWidth)
}

/** A technical value that people compare or look up, such as the name of a header or of a server. */
export const OnPaper = meta.story({
  name: 'In a sentence',
  globals: { ground: 'paper' },
  render: () => (
    <div className="flex w-72 flex-col gap-4 font-body text-body font-light">
      <p>
        The header <Code>Reply-To</Code> names another address.
      </p>
      <p className="rounded-xl bg-card p-6 shadow-card">
        Sent through <Code>mail-relay-04.finance.internal.accounts.example.com</Code>
      </p>
    </div>
  ),
  play: async ({ canvasElement }) => check(canvasElement),
})

/** A value that comes from an email. `UntrustedText` inside shows hidden characters, here one without width. */
export const FromAnEmail = meta.story({
  name: 'A value from an email',
  render: () => (
    <Text className="w-72">
      The answer goes to{' '}
      <Code>
        <UntrustedText text={'service@par\u200Bcel.example.com'} />
      </Code>
    </Text>
  ),
})

/** Several lines, such as the headers of an email. Long lines break, so nothing is hidden at the edge. */
export const SeveralLines = meta.story({
  name: 'Several lines',
  render: () => (
    <pre className="w-72 rounded-lg bg-card p-4 whitespace-pre-wrap shadow-card">
      <Code className="bg-transparent">{'From: service@parcel.example.com\nReply-To: desk@example.com\nSubject: Your parcel is waiting'}</Code>
    </pre>
  ),
})

/** The same values in a Midnight view, where people examine an email. */
export const OnMidnight = OnPaper.extend({
  name: 'On Midnight',
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => check(canvasElement),
})
