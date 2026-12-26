import { expect, screen, userEvent, waitFor } from 'storybook/test'
import preview from '../../../.storybook/preview.tsx'
import { atWidth, expectView, onMidnight, viewParameters } from '../../views/frame.tsx'
import { LessonStep } from './LessonStep.tsx'

/* The page scrolls by itself, so on the docs page each story gets a window of its own. That window is
 * as wide as the docs page, so only the stories for tests check the width. */
const meta = preview.meta({
  title: 'Patterns/Screens/Lesson step',
  parameters: { grounds: ['paper', 'night'], ...viewParameters, docs: { story: { inline: false, height: '800px' } } },
})

const first = 'Read an address from the end'
const second = 'Which address belongs to Contoso?'
const third = 'You can read an address now'

/** One idea, shown on two examples below each other. The word people may not know explains itself. */
export const Compare = meta.story({
  name: 'Compare two addresses',
  globals: atWidth.wide,
  render: () => <LessonStep />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('heading', { level: 1, name: first })).toBeVisible()
    await expect(canvas.getByRole('progressbar', { name: 'Sender addresses' })).toHaveAttribute('aria-valuetext', 'Step 1 of 3')
    // The addresses are text from outside. They keep their letters, and none is a link.
    const addresses = [...canvasElement.querySelectorAll('[data-slot="untrusted-email-address"]')]
    await expect(addresses.map((address) => address.textContent)).toEqual(['service@mail.northwind.example', 'service@northwind.parcels.example'])
    for (const address of addresses) {
      await expect(getComputedStyle(address).textTransform).toBe('none')
      await expect(address.closest('a')).toBeNull()
    }
  },
})

/** People try it themselves. Each answer gets its reason, also the right one, and nobody has "failed". */
export const Question = meta.story({
  name: 'A question, answered',
  globals: atWidth.wide,
  render: () => <LessonStep start={2} answer="one" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1, name: second })).toBeVisible()
    await expect(canvas.getByRole('heading', { level: 2, name: 'This one is easy to mix up' })).toBeVisible()
    await expect(canvas.getByText(/It ends in account\.example/)).toBeVisible()
  },
})

/** The end says what to do from now on, and who can see that somebody took the lesson. */
export const Finished = meta.story({
  name: 'The last step',
  globals: atWidth.wide,
  render: () => <LessonStep start={3} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1, name: third })).toBeVisible()
    await expect(canvas.queryByRole('button', { name: 'Continue' })).toBeNull()
  },
})

export const Narrow = Compare.extend({ tags: ['test-only'], name: 'At 320px', globals: atWidth.narrow, play: () => expectView(320) })
export const Dark = Compare.extend({ tags: ['test-only'], name: 'Dark', globals: onMidnight.wide, play: () => expectView(1280) })
export const NarrowDark = Compare.extend({ tags: ['test-only'], name: 'At 320px, dark', globals: onMidnight.narrow, play: () => expectView(320) })
export const QuestionWide = Question.extend({ tags: ['test-only'], name: 'A question at 1280px', play: () => expectView(1280) })
export const FinishedWide = Finished.extend({ tags: ['test-only'], name: 'The last step at 1280px', play: () => expectView(1280) })
export const QuestionNarrow = Question.extend({
  tags: ['test-only'],
  name: 'A question at 320px, dark',
  globals: onMidnight.narrow,
  play: () => expectView(320),
})
export const FinishedNarrow = Finished.extend({
  tags: ['test-only'],
  name: 'The last step at 320px, dark',
  globals: onMidnight.narrow,
  play: () => expectView(320),
})

/** From the first step to the last and back, with the keyboard only. A new step is a new page, so its headline has the focus. */
export const Keyboard = meta.story({
  tags: ['test-only'],
  name: 'Through the lesson with the keyboard',
  render: () => <LessonStep />,
  play: async ({ canvas }) => {
    const title = (name: string): HTMLElement => canvas.getByRole('heading', { level: 1, name })
    // Nothing takes the focus when the page opens.
    await expect(title(first)).not.toHaveFocus()

    canvas.getByRole('button', { name: 'domain' }).focus()
    await userEvent.keyboard('{Enter}')
    const explanation = await screen.findByRole('dialog', { name: 'domain' })
    await waitFor(() => expect(explanation).toBeVisible())
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Continue' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(title(second)).toHaveFocus()
    await expect(canvas.getByRole('progressbar')).toHaveAttribute('aria-valuetext', 'Step 2 of 3')

    canvas.getByRole('button', { name: 'Continue' }).focus()
    await userEvent.keyboard('{Enter}')
    await expect(title(third)).toHaveFocus()

    canvas.getByRole('button', { name: 'Back' }).focus()
    await userEvent.keyboard('{Enter}')
    await expect(title(second)).toHaveFocus()
  },
})

export const Answering = meta.story({
  tags: ['test-only'],
  name: 'Answering the question',
  render: () => <LessonStep start={2} />,
  play: async ({ canvas }) => {
    const check = (): HTMLElement => canvas.getByRole('button', { name: 'Check answer' })
    const group = canvas.getByRole('radiogroup', { name: second })
    // No answer is chosen beforehand, and the button says what is missing.
    for (const option of canvas.getAllByRole('radio')) await expect(option).not.toBeChecked()
    await userEvent.click(check())
    await expect(canvas.getByText(/Choose one of the addresses/)).toBeVisible()
    await expect(group.contains(document.activeElement)).toBe(true)

    await userEvent.click(canvas.getByRole('radio', { name: 'news@shop.contoso.example' }))
    await expect(canvas.queryByText(/Choose one of the addresses/)).toBeNull()
    await userEvent.click(check())
    await expect(canvas.getByRole('heading', { level: 2, name: 'Yes, that is Contoso' })).toHaveFocus()

    // Another choice takes the reasons away, and can be checked again.
    await userEvent.click(canvas.getByRole('radio', { name: /^contoso@mail-service\.example/ }))
    await expect(canvas.queryByRole('heading', { level: 2 })).toBeNull()
    check().focus()
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByRole('heading', { level: 2, name: 'This one is easy to mix up' })).toHaveFocus()
  },
})
