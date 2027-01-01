import { Term } from 'minerva-ui-lib/components/term'
import { Text } from 'minerva-ui-lib/components/text'
import { expect, screen, userEvent, waitFor } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Term',
  component: Term,
  // The explanation opens in a portal on body, so axe checks the whole page.
  parameters: { layout: 'centered', grounds: ['light', 'dark'], a11y: { context: 'body' } },
})

/** A sentence needs a word that some readers don't know. Who knows it reads on, the others press it. */
export const InSentence = meta.story({
  name: 'In a sentence',
  render: () => (
    <Text className="max-w-md">
      The <Term word="domain">The end of an address, such as northwind.example. Only its owner decides who uses it.</Term> stands at the end. What comes before
      it can be anything.
    </Text>
  ),
  play: async ({ canvas }) => {
    const word = canvas.getByRole('button', { name: 'domain' })
    await expect(word).toHaveAttribute('aria-haspopup', 'dialog')
    await expect(word).toHaveAttribute('aria-expanded', 'false')
    const { textDecorationLine, textDecorationStyle, textTransform } = getComputedStyle(word)
    await expect([textDecorationLine, textDecorationStyle, textTransform]).toEqual(['underline', 'dotted', 'none'])
    await userEvent.click(word)
    const explanation = await screen.findByRole('dialog', { name: 'domain' })
    await expect(explanation).toHaveAccessibleDescription(/^The end of an address/)
    await expect(word).toHaveAttribute('aria-expanded', 'true')
    // While it fades in, the check for accessibility would take the page behind it for the one in use.
    await waitFor(() => expect(getComputedStyle(explanation).opacity).toBe('1'))
  },
})

/** Two or three words that belong together. They stay in one line where there is room. */
export const TwoWords = meta.story({
  name: 'Two words, in small text',
  render: () => (
    <Text size="label" className="max-w-md">
      This name contains a <Term word="hidden character">A sign that takes no room on the screen. It can make one name look like another.</Term>, so read the
      address below it.
    </Text>
  ),
})

/** The same word in the dark mode. */
export const Dark = InSentence.extend({ name: 'Dark', globals: { ground: 'dark' } })

/** Tab reaches the word, Enter and Space open it, Escape closes it and returns the focus. */
export const Keyboard = InSentence.extend({
  tags: ['test-only'],
  name: 'Keyboard',
  play: async ({ canvas }) => {
    const word = canvas.getByRole('button', { name: 'domain' })
    for (const key of ['{Enter}', ' ']) {
      if (document.activeElement !== word) await userEvent.tab()
      await expect(word).toHaveFocus()
      await userEvent.keyboard(key)
      const explanation = await screen.findByRole('dialog', { name: 'domain' })
      await waitFor(() => expect(explanation).toHaveFocus())
      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
      await expect(word).toHaveFocus()
    }
  },
})

/** The same on a page from right to left. */
export const RightToLeft = Keyboard.extend({ name: 'Right to left', tags: ['test-only'], globals: { direction: 'rtl' } })
