import { CodeBlock } from 'minerva-ui-lib/components/code-block'
import { CopyButton } from 'minerva-ui-lib/components/copy-button'
import { Text } from 'minerva-ui-lib/components/text'
import { expect, spyOn, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/CopyButton',
  component: CopyButton,
  parameters: { layout: 'centered', grounds: ['paper', 'night'] },
})

const key = 'whpk_EXAMPLE0ONLY0NOT0A0REAL0KEY0000000000000000='
const steps = ['Open the settings of your mail server.', 'Add the address reports@example.com.', 'Save, and send a test.']

/** Replaces the clipboard while `run` runs. `answer` is what the browser says to each try. */
async function withClipboard(answer: () => Promise<void>, run: (writeText: ReturnType<typeof spyOn>) => Promise<void>): Promise<void> {
  const writeText = spyOn(navigator.clipboard, 'writeText').mockImplementation(answer)
  try {
    await run(writeText)
  } finally {
    writeText.mockRestore()
  }
}
const allowed = async (): Promise<void> => undefined
const refused = (): Promise<void> => Promise.reject(new DOMException('Denied', 'NotAllowedError'))

/** A key, a record or an address of Minerva that people need in another program. It stands below the lines it copies, in the place for it in `CodeBlock`. */
export const Key = meta.story({
  name: 'A key to copy',
  render: () => (
    <div className="w-72 sm:w-120">
      <CodeBlock aria-label="Public key" wrap action={<CopyButton value={key}>Copy key</CopyButton>}>
        {key}
      </CodeBlock>
    </div>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Copy key' })
    await withClipboard(allowed, async (writeText) => {
      await userEvent.tab()
      await expect(button).toHaveFocus()
      await userEvent.keyboard('{Enter}')
      await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('Copied.'))
      await userEvent.keyboard(' ')
      await waitFor(() => expect(writeText).toHaveBeenCalledTimes(2))
      await userEvent.click(button)
      await expect(writeText.mock.calls).toEqual([[key], [key], [key]])
      await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('Copied.'))
      // The button keeps its name and the focus.
      await expect(button).toHaveAccessibleName('Copy key')
      await expect(button).toHaveFocus()
    })
  },
})

/** Beside a short value, where words would repeat what stands there. `aria-label` says what is copied. */
export const IconOnly = meta.story({
  name: 'Only an icon',
  render: () => (
    <div className="flex w-72 items-start gap-2">
      <Text size="data" className="py-2">
        4711
      </Text>
      <CopyButton iconOnly aria-label="Copy case number" value="4711" />
    </div>
  ),
  play: async ({ canvas }) => {
    await withClipboard(allowed, async (writeText) => {
      await userEvent.click(canvas.getByRole('button', { name: 'Copy case number' }))
      await expect(writeText).toHaveBeenCalledWith('4711')
      await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('Copied.'))
    })
  },
})

/** A text that is put together from what is on the page. `value` is a function, so this happens only when somebody copies. */
export const MadeWhenPressed = meta.story({
  name: 'Several lines at once',
  render: () => (
    <div className="flex w-72 flex-col gap-4">
      <ol className="flex list-decimal flex-col gap-1 pl-5 font-body text-label">
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <CopyButton value={() => steps.join('\n')}>Copy steps</CopyButton>
    </div>
  ),
  play: async ({ canvas }) => {
    await withClipboard(allowed, async (writeText) => {
      await userEvent.click(canvas.getByRole('button', { name: 'Copy steps' }))
      await expect(writeText).toHaveBeenCalledWith(steps.join('\n'))
    })
  },
})

/** Some browsers and embedded pages refuse to copy. The message then says what to do, and stays until the next try. That is why the text itself has to stand on the page. */
export const Refused = Key.extend({
  name: 'The browser refuses',
  play: async ({ canvas }) => {
    const status = canvas.getByRole('status')
    await withClipboard(refused, async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Copy key' }))
      await waitFor(() => expect(status).toHaveTextContent('Not copied. Select the text and copy it.'))
      await expect(status).toBeVisible()
    })
  },
})

/** The same refusal in the dark mode. */
export const Dark = Refused.extend({ name: 'Dark', globals: { ground: 'night' } })

/** The words come from the library's translations. */
export const German = meta.story({
  name: 'In German',
  tags: ['test-only'],
  globals: { language: 'de' },
  render: () => <CopyButton value="4711">Nummer kopieren</CopyButton>,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole('button', { name: 'Nummer kopieren' })
    await withClipboard(allowed, async () => {
      await userEvent.click(button)
      await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('Kopiert.'))
    })
    await withClipboard(refused, async () => {
      await userEvent.click(button)
      await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('Nicht kopiert. Markiere den Text und kopiere ihn.'))
    })
  },
})
