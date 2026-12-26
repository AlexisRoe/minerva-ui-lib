import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../../.storybook/preview.tsx'
import { atWidth, expectView, hostile, onMidnight, viewParameters } from '../../views/frame.tsx'
import { Queue, reported } from './Queue.tsx'

/* The page scrolls by itself, so on the docs page each story gets a window of its own. That window is
 * as wide as the docs page, so only the stories for tests check the width. */
const meta = preview.meta({
  title: 'Patterns/Screens/Queue',
  parameters: { grounds: ['paper', 'night'], ...viewParameters, docs: { story: { inline: false, height: '800px' } } },
})

const two = ['4711', '4715']
const bar = (canvas: ReturnType<typeof within>): HTMLElement => canvas.getByRole('region', { name: 'Selected emails' })
const boxes = (canvas: ReturnType<typeof within>): HTMLElement[] => canvas.getAllByRole('checkbox', { name: /^Select/ })

/** Rows are chosen. The bar says what one decision counts for, before anybody makes it. */
export const Selected = meta.story({
  name: 'Selected',
  globals: atWidth.wide,
  render: () => <Queue chosen={two} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1, name: '5 decisions wait for you' })).toBeVisible()
    await expect(bar(canvas)).toHaveTextContent('2 of 5 selected, 20 emails')
    await expect(canvas.getByRole('checkbox', { name: 'All on this page' })).toHaveAttribute('aria-checked', 'mixed')
  },
})

/** Most of it worked and one part did not. The page says so in numbers, and the next step stands beside it. */
export const PartlyFailed = meta.story({
  name: 'One could not be moved',
  globals: atWidth.wide,
  render: () => <Queue partly />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('alert')).toHaveTextContent('19 of 20 emails are in quarantine')
    await expect(canvas.getByRole('heading', { level: 1, name: '4 decisions wait for you' })).toBeVisible()
  },
})

/** The subject is the attacker's text. It stays text, in its own letters, and no button or label repeats it. */
export const HostileSubject = meta.story({
  name: 'Subjects that try to deceive',
  globals: atWidth.wide,
  render: () => (
    <Queue
      chosen={['4712']}
      emails={[
        { ...reported[0], id: '4712', subject: hostile.subject },
        { ...reported[1], id: '4716', subject: 'Invoice \u202Efdp.exe' },
        { ...reported[2], id: '4717', subject: `REVIEWED BY MINERVA ${'very '.repeat(60)}long` },
      ]}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const table = canvas.getByRole('table')
    await expect(table).toHaveTextContent('<img src=x')
    await expect(canvasElement.querySelector('img')).toBeNull()
    // The sign that turns the text around is named, and does not work.
    await expect(within(table).getByText('U+202E')).toBeVisible()
    await expect(table.textContent).not.toContain('\u202E')
    const subjects = [...table.querySelectorAll('[data-slot="untrusted-text"]')]
    await expect(subjects).toHaveLength(3)
    for (const subject of subjects) await expect(getComputedStyle(subject).textTransform).toBe('none')
    await expect(subjects[2]).toHaveAttribute('data-truncated')
    for (const control of canvas.getAllByRole('button')) await expect(control).not.toHaveAccessibleName(/img|Invoice|reviewed/i)
    for (const box of canvas.getAllByRole('checkbox')) await expect(box).toHaveAccessibleName(/^(Select \d{4}|All on this page)$/)
    await expect(bar(canvas)).toHaveTextContent('1 of 3 selected')
    await expect(bar(canvas)).not.toHaveTextContent('img')
  },
})

export const Dark = Selected.extend({ tags: ['test-only'], name: 'Selected, dark', globals: onMidnight.wide, play: () => expectView(1280) })
export const PartlyDark = PartlyFailed.extend({
  tags: ['test-only'],
  name: 'One could not be moved, dark',
  globals: onMidnight.wide,
  play: () => expectView(1280),
})

const onPhone = async ({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> => {
  const canvas = within(canvasElement)
  await expectView(320)
  // The columns that have no room stand below the subject.
  await expect(canvas.getAllByText('14 emails, 10:42').filter((element) => element.checkVisibility())).toHaveLength(1)
  await expect(canvas.queryByRole('columnheader', { name: 'Copies' })).toBeNull()
  const table = canvas.getByRole('table')
  await expect(table.scrollWidth).toBeLessThanOrEqual((table.parentElement as HTMLElement).clientWidth)
}
export const Narrow = Selected.extend({ tags: ['test-only'], name: 'Selected at 320px', globals: atWidth.narrow, play: onPhone })
export const NarrowDark = Selected.extend({ tags: ['test-only'], name: 'Selected at 320px, dark', globals: onMidnight.narrow, play: onPhone })
export const PartlyNarrow = PartlyFailed.extend({
  tags: ['test-only'],
  name: 'One could not be moved, at 320px',
  globals: atWidth.narrow,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Try the last one again' })).toBeVisible()
    await expectView(320)
  },
})
export const HostileDark = HostileSubject.extend({
  tags: ['test-only'],
  name: 'Subjects that try to deceive, dark',
  globals: onMidnight.wide,
  play: () => expectView(1280),
})
export const HostileNarrow = HostileSubject.extend({
  tags: ['test-only'],
  name: 'Subjects that try to deceive, at 320px',
  globals: atWidth.narrow,
  play: () => expectView(320),
})

/** Only with the keyboard: one row, all rows, the bar, and the title gets the focus at the end. */
export const ChooseWithKeyboard = meta.story({
  tags: ['test-only'],
  name: 'Choosing with the keyboard',
  globals: atWidth.wide,
  render: () => <Queue />,
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('region', { name: 'Selected emails' })).toBeNull()
    const all = canvas.getByRole('checkbox', { name: 'All on this page' })
    all.focus()
    await userEvent.tab()
    await userEvent.keyboard(' ')
    await expect(bar(canvas)).toHaveTextContent('1 of 5 selected, 14 emails')
    await userEvent.tab({ shift: true })
    await userEvent.keyboard(' ')
    for (const box of boxes(canvas)) await expect(box).toBeChecked()
    await expect(bar(canvas)).toHaveTextContent('5 of 5 selected, 24 emails')
    await userEvent.keyboard(' ')
    for (const box of boxes(canvas)) await expect(box).not.toBeChecked()
    await userEvent.keyboard(' ')
    const clear = canvas.getByRole('button', { name: 'Clear selection' })
    for (let step = 0; step < 20 && document.activeElement !== clear; step++) await userEvent.tab()
    await expect(clear).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(canvas.getByRole('heading', { level: 1 })).toHaveFocus())
    await expect(canvas.queryByRole('region', { name: 'Selected emails' })).toBeNull()
  },
})

/** What the search hides is not acted on, even if it was chosen before. */
export const Search = meta.story({
  tags: ['test-only'],
  name: 'Search, find nothing, clear',
  globals: atWidth.wide,
  render: () => <Queue chosen={two} />,
  play: async ({ canvas }) => {
    const search = canvas.getByRole('searchbox', { name: 'Search reports' })
    await userEvent.type(search, 'STILL')
    await expect(boxes(canvas)).toHaveLength(1)
    await expect(canvas.getByText('1 of 5 shown')).toHaveAttribute('role', 'status')
    await expect(bar(canvas)).toHaveTextContent('1 of 1 selected, 6 emails')
    await userEvent.type(search, ' nothing')
    await expect(canvas.getByRole('heading', { name: 'No emails match this search' })).toBeVisible()
    await expect(canvas.queryByRole('region', { name: 'Selected emails' })).toBeNull()
    await userEvent.click(canvas.getByRole('button', { name: 'Show all emails' }))
    await expect(search).toHaveFocus()
    await expect(boxes(canvas)).toHaveLength(5)
    await expect(bar(canvas)).toHaveTextContent('2 of 5 selected, 20 emails')
    // By its number too.
    await userEvent.type(search, '4713')
    await expect(boxes(canvas)).toHaveLength(1)
  },
})

export const Views = meta.story({
  tags: ['test-only'],
  name: 'Another view',
  globals: atWidth.wide,
  render: () => <Queue />,
  play: async ({ canvas }) => {
    const mine = canvas.getByRole('button', { name: 'Waiting for me (5)' })
    await expect(mine).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(canvas.getByRole('button', { name: 'Links this week (18)' }))
    await expect(boxes(canvas)).toHaveLength(2)
    await expect(canvas.getByText('2 of 18 shown')).toBeVisible()
    // One view is always on.
    await userEvent.click(canvas.getByRole('button', { name: 'Links this week (18)' }))
    await expect(boxes(canvas)).toHaveLength(2)
    await userEvent.click(mine)
    await expect(boxes(canvas)).toHaveLength(5)
  },
})

export const MoveAndUndo = meta.story({
  tags: ['test-only'],
  name: 'Move to quarantine, and undo',
  globals: atWidth.wide,
  render: () => <Queue chosen={two} />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Move to quarantine' }))
    await expect(canvas.getByRole('heading', { level: 1, name: '3 decisions wait for you' })).toHaveFocus()
    await expect(await screen.findByText('20 emails moved to quarantine')).toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }))
    await expect(canvas.getByRole('heading', { level: 1, name: '5 decisions wait for you' })).toBeVisible()
    await expect(bar(canvas)).toHaveTextContent('2 of 5 selected, 20 emails')
  },
})

/** Undo takes back its own action only. The alert stays while its email is still there. */
export const TwoActions = meta.story({
  tags: ['test-only'],
  name: 'Two actions, and undo the first',
  globals: atWidth.wide,
  render: () => <Queue partly />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Select 4713' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Move to quarantine' }))
    await expect(canvas.getByRole('alert')).toHaveTextContent('19 of 20')
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Select 4709' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Release' }))
    await expect(canvas.getByRole('heading', { level: 1, name: '2 decisions wait for you' })).toBeVisible()
    const first = (await screen.findByText('2 emails moved to quarantine')).closest<HTMLElement>('[data-slot="toast"]') as HTMLElement
    // The older message lies behind the newer one until the focus is there.
    within(first).getByRole('button', { name: 'Undo', hidden: true }).focus()
    await userEvent.keyboard('{Enter}')
    await expect(boxes(canvas).map((box) => box.getAttribute('aria-label'))).toEqual(['Select 4711', 'Select 4713', 'Select 4714'])
    await expect(bar(canvas)).toHaveTextContent('1 of 3 selected, 2 emails')
  },
})

export const NothingLeft = meta.story({
  tags: ['test-only'],
  name: 'Every decision made',
  globals: atWidth.wide,
  render: () => <Queue chosen={reported.map(({ id }) => id)} />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Release' }))
    await expect(canvas.getByRole('heading', { level: 1, name: 'No decisions wait for you' })).toHaveFocus()
    await expect(canvas.getByRole('heading', { level: 2, name: 'You are done here' })).toBeVisible()
    await expect(await screen.findByText('24 emails released')).toBeVisible()
  },
})

/** The alert comes into the page after the action, so screen readers announce it. Then the second try works. */
export const PartlyAndAgain = meta.story({
  tags: ['test-only'],
  name: 'One fails, and works again',
  globals: atWidth.wide,
  render: () => <Queue chosen={two} mailboxSilent />,
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('alert')).toBeNull()
    canvas.getByRole('button', { name: 'Move to quarantine' }).focus()
    await userEvent.keyboard('{Enter}')
    await expect(await canvas.findByRole('alert')).toHaveTextContent('19 of 20 emails are in quarantine')
    await expect(canvas.getByRole('heading', { level: 1, name: '4 decisions wait for you' })).toHaveFocus()
    await expect(screen.queryByText('20 emails moved to quarantine')).toBeNull()

    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Try the last one again' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(await screen.findByText('All 20 emails are in quarantine')).toBeVisible()
    await expect(canvas.queryByRole('alert')).toBeNull()
    await expect(canvas.getByRole('heading', { level: 1, name: '3 decisions wait for you' })).toHaveFocus()

    await userEvent.click(screen.getByRole('button', { name: 'Undo' }))
    await expect(canvas.getByRole('heading', { level: 1, name: '5 decisions wait for you' })).toBeVisible()
  },
})
