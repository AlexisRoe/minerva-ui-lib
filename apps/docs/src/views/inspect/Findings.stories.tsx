import { expect, screen, userEvent, within } from 'storybook/test'
import preview from '../../../.storybook/preview.tsx'
import { expectView, onMidnight, onPaper, viewParameters } from '../frame.tsx'
import { Findings, hostileEmail, ordinaryEmail } from './Findings.tsx'

const meta = preview.meta({ title: 'Views/Inspect/Findings of an email', parameters: viewParameters })

const email = () => within(screen.getByRole('region', { name: 'Reported email' }))
const list = () => within(screen.getByRole('list', { name: 'What Minerva found' }))
const names = (buttons: HTMLElement[]): (string | null)[] => buttons.map((button) => button.getAttribute('aria-label'))

const check = (width: 320 | 1280) => async (): Promise<void> => {
  await expectView(width)
  // Every state, two findings about one value, and one without a place in the email.
  for (const word of ['Suspicious', 'Warning', 'Check passed']) await expect(list().getAllByText(word)[0]).toBeVisible()
  await expect(names(email().getAllByRole('button'))).toEqual([
    'Finding 1: The signature of the domain is valid',
    'Finding 2: Replies go to another domain',
    'Finding 3: Nobody in your company has written to this address before',
    'Finding 4: The link leads to a page that asks for a password',
    'Finding 5: The attachment holds no program',
  ])
  await expect(list().getAllByRole('listitem')).toHaveLength(6)
  // Each value stands right below its name, whether it has a marker or not.
  for (const name of email().getAllByRole('term')) {
    const value = name.nextElementSibling?.getBoundingClientRect()
    const { left, width: wide, bottom } = name.getBoundingClientRect()
    await expect([value?.left, value?.width, value?.top]).toEqual([left, wide, bottom])
  }
  const [left, right] = [screen.getByRole('region', { name: 'Reported email' }), screen.getByRole('region', { name: 'What Minerva found' })]
  if (width === 320) await expect(right.getBoundingClientRect().top).toBeGreaterThanOrEqual(left.getBoundingClientRect().bottom)
  else await expect(right.getBoundingClientRect().left).toBeGreaterThanOrEqual(left.getBoundingClientRect().right)
}

/** An invented email with findings of all three states. The backend found them; the page only shows them. */
export const Light = meta.story({ globals: onPaper.wide, render: () => <Findings email={ordinaryEmail} />, play: check(1280) })
export const Dark = meta.story({ globals: onMidnight.wide, render: () => <Findings email={ordinaryEmail} />, play: check(1280) })
export const Narrow = meta.story({ name: 'At 320px', globals: onPaper.narrow, render: () => <Findings email={ordinaryEmail} />, play: check(320) })

const heading = (name: string): HTMLElement => screen.getByRole('heading', { level: 2, name })

/** Only with the keyboard: the focus goes to the finding, and back to where it came from. */
const byKeyboard = (width: 320 | 1280) =>
  async function play(): Promise<void> {
    // From a marker in the email.
    const marker = email().getByRole('button', { name: 'Finding 2: Replies go to another domain' })
    marker.focus()
    await userEvent.keyboard('{Enter}')
    await expect(heading('Finding 2: Replies go to another domain')).toHaveFocus()
    await expect(screen.getByText('Reply-To: parcel@collect.example.net')).toBeVisible()
    await expect(screen.queryByRole('list', { name: 'What Minerva found' })).toBeNull()
    await userEvent.tab({ shift: true })
    await expect(screen.getByRole('button', { name: 'All findings' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(marker).toHaveFocus()
    // From the list. The same finding, and one without a place.
    const same = list().getByRole('button', { name: /^Finding 2/ })
    same.focus()
    await userEvent.keyboard(' ')
    await expect(heading('Finding 2: Replies go to another domain')).toHaveFocus()
    await userEvent.click(screen.getByRole('button', { name: 'All findings' }))
    await expect(same).toHaveFocus()
    const last = list().getByRole('button', { name: /^Finding 6/ })
    last.focus()
    await userEvent.keyboard('{Enter}')
    await expect(heading('Finding 6: Twelve people in your company got the same email')).toHaveFocus()
    await expect(screen.getByText('No single place in the email')).toBeVisible()
    await expectView(width)
  }

export const Keyboard = meta.story({
  name: 'Open a finding and go back',
  globals: onPaper.wide,
  render: () => <Findings email={ordinaryEmail} />,
  play: byKeyboard(1280),
})
export const KeyboardNarrow = meta.story({
  name: 'Open a finding at 320px',
  globals: onMidnight.narrow,
  render: () => <Findings email={ordinaryEmail} />,
  play: byKeyboard(320),
})

/** Markup, a look-alike domain and a character that turns text around, in the email and in the findings that quote it. */
const contained = (width: 320 | 1280) =>
  async function play(): Promise<void> {
    await expectView(width)
    const region = screen.getByRole('region', { name: 'Reported email' })
    await expect(region.querySelectorAll('img, a, script')).toHaveLength(0)
    for (const button of email().getAllByRole('button')) await expect(button).toHaveAttribute('data-slot', 'finding-marker')
    await expect(screen.queryByRole('button', { name: 'Mark as safe' })).toBeNull()
    await userEvent.click(email().getByRole('button', { name: /^Finding 5: The name invoice \[Hidden character: right-to-left override\] fdp\.exe/ }))
    await expect(screen.getByRole('heading', { level: 2, name: /^Finding 5/ })).toHaveFocus()
    await expect(document.querySelector('main')?.textContent).not.toContain('\u202E')
    await expectView(width)
  }

export const Hostile = meta.story({ name: 'Hostile email', globals: onMidnight.wide, render: () => <Findings email={hostileEmail} />, play: contained(1280) })
export const HostileNarrow = meta.story({
  name: 'Hostile email at 320px',
  globals: onMidnight.narrow,
  render: () => <Findings email={hostileEmail} />,
  play: contained(320),
})
