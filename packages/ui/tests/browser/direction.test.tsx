import './media.css'
import { MinervaProviders } from 'minerva-ui-lib/app'
import { Button } from 'minerva-ui-lib/components/button'
import { Calendar } from 'minerva-ui-lib/components/calendar'
import { CodeBlock } from 'minerva-ui-lib/components/code-block'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from 'minerva-ui-lib/components/collapsible'
import { Dialog, DialogContent, DialogTitle } from 'minerva-ui-lib/components/dialog'
import { Direction } from 'minerva-ui-lib/components/direction'
import { Drawer, DrawerContent, type DrawerProps, DrawerTitle } from 'minerva-ui-lib/components/drawer'
import { Input } from 'minerva-ui-lib/components/input'
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from 'minerva-ui-lib/components/popover'
import { Switch } from 'minerva-ui-lib/components/switch'
import { Tabs, TabsList, TabsTrigger } from 'minerva-ui-lib/components/tabs'
import { Textarea } from 'minerva-ui-lib/components/textarea'
import { toast } from 'minerva-ui-lib/components/toast'
import { createI18n } from 'minerva-ui-lib/i18n'
import { ArrowRightIcon, CheckIcon } from 'minerva-ui-lib/icons'
import { ActivityCalendar } from 'minerva-ui-lib/minerva/activity-calendar'
import { WeekCalendar } from 'minerva-ui-lib/minerva/week-calendar'
import { UntrustedEmailAddress, UntrustedText, UntrustedUrl } from 'minerva-ui-lib/security'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from './render.tsx'

const root = document.documentElement
const arabic = (language = 'ar') => createI18n({ languages: ['en', 'ar'], fallback: 'en', language })

/** An app in Arabic, or in `language`. */
function show(children: ReactNode, language?: string) {
  const i18n = arabic(language)
  render(<MinervaProviders i18n={i18n}>{children}</MinervaProviders>)
  return i18n
}

const box = (element: Element): DOMRect => element.getBoundingClientRect()
const find = (selector: string): HTMLElement => document.querySelector(selector) as HTMLElement
const focused = (): string | null | undefined => document.activeElement?.textContent

afterEach(() => {
  root.removeAttribute('dir')
  root.removeAttribute('lang')
})

const tabs = (
  <Tabs defaultValue="a">
    <TabsList aria-label="Views">
      <TabsTrigger value="a">First</TabsTrigger>
      <TabsTrigger value="b">Second</TabsTrigger>
      <TabsTrigger value="c">Third</TabsTrigger>
    </TabsList>
  </Tabs>
)

describe('the direction of the page', () => {
  it.each([
    ['en', 'ltr'],
    ['ar', 'rtl'],
  ])('is set with the language: %s is %s', (language, dir) => {
    arabic(language)
    expect([root.lang, root.dir]).toEqual([language, dir])
  })

  it('follows a change of the language, and so do the arrow keys', async () => {
    const i18n = show(tabs, 'en')
    await page.getByRole('tab', { name: 'First' }).click()
    await userEvent.keyboard('{ArrowRight}')
    expect(focused()).toBe('Second')
    await i18n.changeLanguage('ar')
    expect([root.lang, root.dir]).toEqual(['ar', 'rtl'])
    await expect.poll(() => box(find('[role=tab]')).left > box(find('[role=tab]:last-child')).left).toBe(true)
    await userEvent.keyboard('{ArrowLeft}')
    expect(focused()).toBe('Third')
    await userEvent.keyboard('{ArrowRight}')
    expect(focused()).toBe('Second')
    await i18n.changeLanguage('en')
    expect(root.dir).toBe('ltr')
  })
})

describe('Direction', () => {
  it('sets the language and the direction of its part, and leaves the page alone', async () => {
    show(
      <Direction language="ar" render={<section aria-label="Quote" />}>
        {tabs}
      </Direction>,
      'en',
    )
    const part = page.getByRole('region', { name: 'Quote' })
    await expect.element(part).toHaveAttribute('dir', 'rtl')
    await expect.element(part).toHaveAttribute('lang', 'ar')
    expect(root.dir).toBe('ltr')
    await page.getByRole('tab', { name: 'First' }).click()
    await userEvent.keyboard('{ArrowLeft}')
    expect(focused()).toBe('Second')
  })

  it('gives its language and direction to what opens in a portal', async () => {
    show(
      <Direction language="ar">
        <Popover>
          <PopoverTrigger>Open</PopoverTrigger>
          <PopoverContent>
            <PopoverTitle>Panel</PopoverTitle>
          </PopoverContent>
        </Popover>
      </Direction>,
      'en',
    )
    await page.getByRole('button', { name: 'Open' }).click()
    const panel = page.getByRole('dialog').element()
    expect(getComputedStyle(panel).direction).toBe('rtl')
    expect(panel.closest('[lang]')?.getAttribute('lang')).toBe('ar')
  })

  it('turns no arrow in a part from left to right on a page from right to left', async () => {
    show(
      <>
        <ArrowRightIcon label="Next" />
        <CheckIcon label="Done" />
        <Direction language="en">
          <ArrowRightIcon label="Next in English" />
        </Direction>
      </>,
    )
    await expect.element(page.getByRole('img', { name: 'Next', exact: true })).toBeVisible()
    const turn = (name: string): string => getComputedStyle(page.getByRole('img', { name, exact: true }).element()).rotate
    expect([turn('Next'), turn('Done'), turn('Next in English')]).toEqual(['180deg', 'none', 'none'])
  })

  it('has no letter spacing in Arabic, and has it again in English', async () => {
    show(
      <>
        <Button>Send</Button>
        <Direction language="en">
          <Button>Cancel</Button>
        </Direction>
      </>,
    )
    await expect.element(page.getByRole('button', { name: 'Send' })).toHaveStyle({ letterSpacing: 'normal' })
    expect(getComputedStyle(page.getByRole('button', { name: 'Cancel' }).element()).letterSpacing).not.toBe('normal')
  })
})

describe('what moves and stands at a side', () => {
  const drawer = (swipeDirection: DrawerProps['swipeDirection']) => (
    <Drawer defaultOpen swipeDirection={swipeDirection}>
      <DrawerContent>
        <DrawerTitle>Menu</DrawerTitle>
      </DrawerContent>
    </Drawer>
  )
  const side = async (): Promise<string> => {
    await expect.element(page.getByRole('dialog')).toBeVisible()
    const panel = page.getByRole('dialog').element()
    await expect.poll(() => panel.getAnimations().length).toBe(0)
    const { left, right } = box(panel)
    return left <= 0 ? 'left' : right >= innerWidth ? 'right' : 'middle'
  }

  it.each([
    ['en', 'start', 'left'],
    ['en', 'end', 'right'],
    ['ar', 'start', 'right'],
    ['ar', 'end', 'left'],
    ['ar', 'left', 'left'],
    ['ar', 'right', 'right'],
  ] as const)('opens a drawer in %s with "%s" at the %s', async (language, swipeDirection, expected) => {
    show(drawer(swipeDirection), language)
    expect(await side()).toBe(expected)
  })

  it('has the X of a dialog at the end of the line', async () => {
    show(
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>Delete?</DialogTitle>
        </DialogContent>
      </Dialog>,
    )
    await expect.element(page.getByRole('dialog')).toBeVisible()
    const panel = box(page.getByRole('dialog').element())
    expect(box(page.getByRole('button', { name: 'إغلاق' }).element()).right).toBeLessThan(panel.left + panel.width / 2)
    expect(panel.left + panel.width / 2).toBeCloseTo(innerWidth / 2, 0)
  })

  it('moves the switch towards the end, inside its track', async () => {
    show(<Switch aria-label="Alerts" defaultChecked />)
    await expect.element(page.getByRole('switch')).toBeVisible()
    const track = box(page.getByRole('switch').element())
    const thumb = box(find('[data-slot=switch-thumb]'))
    expect(thumb.left).toBeGreaterThanOrEqual(track.left)
    expect(thumb.right).toBeLessThan(track.left + track.width / 2 + 2)
  })

  it('shows a toast at the end of the line, and it leaves to that side', async () => {
    await page.viewport(1000, 700)
    show(<p>Page</p>)
    await expect.element(page.getByText('Page')).toBeVisible()
    const id = toast.add({ title: 'Saved' })
    await expect.element(page.getByText('Saved')).toBeVisible()
    const item = find('[data-slot=toast]')
    expect(box(item).left).toBeCloseTo(16, 0)
    const probe = item.appendChild(document.createElement('div'))
    probe.style.width = '100px'
    probe.style.transform = 'var(--aside)'
    expect(new DOMMatrix(getComputedStyle(probe).transform).m41).toBe(-150)
    probe.remove()
    toast.close(id)
  })

  it('points the arrow of a closed part along the line, and of an open one down', async () => {
    show(
      <Collapsible>
        <CollapsibleTrigger>Details</CollapsibleTrigger>
        <CollapsibleContent>Text</CollapsibleContent>
      </Collapsible>,
    )
    const trigger = page.getByRole('button', { name: 'Details' })
    await expect.element(trigger).toBeVisible()
    const arrow = find('[data-slot=collapsible-trigger] svg')
    expect(getComputedStyle(arrow).rotate).toBe('180deg')
    await trigger.click()
    await expect.poll(() => getComputedStyle(arrow).rotate).toBe('90deg')
  })
})

describe('the arrow keys in a month', () => {
  it('go to the day that stands there, in both calendars', async () => {
    show(
      <>
        <Calendar defaultValue="2026-12-09" today="2026-12-24" />
        <ActivityCalendar month="2026-11" totals={{}} selected="2026-11-11" onSelectedChange={() => undefined} />
      </>,
    )
    await expect.element(page.getByRole('grid')).toBeVisible()
    const press = async (start: HTMLElement): Promise<void> => {
      start.focus()
      await userEvent.keyboard('{ArrowLeft}')
      await expect.poll(() => document.activeElement).not.toBe(start)
      const next = document.activeElement as HTMLElement
      expect(box(next).right).toBeLessThanOrEqual(box(start).left + 1)
      expect(box(next).top).toBeCloseTo(box(start).top, 0)
      await userEvent.keyboard('{ArrowRight}')
      await expect.poll(() => document.activeElement).toBe(start)
    }
    await press(find('[data-day="2026-12-09"] button'))
    await press(find('[data-date="2026-11-11"]'))
  })
})

describe('text that decides for itself', () => {
  it('follows the first letter in a Textarea, and the page while it is empty', async () => {
    show(<Textarea aria-label="Note" />)
    const field = page.getByRole('textbox')
    await expect.element(field).toHaveStyle({ direction: 'rtl' })
    await field.fill('Hello')
    await expect.element(field).toHaveStyle({ direction: 'ltr' })
    await field.fill('مرحبا Minerva')
    await expect.element(field).toHaveStyle({ direction: 'rtl' })
  })

  it('reads an address and a phone number from left to right, and a name as the page', async () => {
    show(['text', 'email', 'url', 'tel'].map((type) => <Input key={type} type={type} aria-label={type} />))
    await expect.element(page.getByRole('textbox', { name: 'email' })).toBeVisible()
    const directions = [...document.querySelectorAll('input')].map((input) => getComputedStyle(input).direction)
    expect(directions).toEqual(['rtl', 'ltr', 'ltr', 'ltr'])
  })

  it('shows code from left to right, with its start in view', async () => {
    show(
      <div style={{ width: 200 }}>
        <CodeBlock aria-label="Command">{`pnpm add --save-exact ${'minerva '.repeat(20)}`}</CodeBlock>
      </div>,
    )
    await expect.element(page.getByRole('group', { name: 'Command' })).toBeVisible()
    const code = find('code')
    expect(getComputedStyle(code).direction).toBe('ltr')
    expect(box(code).left).toBeGreaterThanOrEqual(box(find('[data-slot=code-block]')).left)
  })

  it('aligns a block of untrusted text by its own first letter, on both pages', async () => {
    show(
      <>
        <UntrustedText className="block" text="Dear team, your invoice" data-testid="english" />
        <UntrustedText className="block" text="«مرحبا» Minerva" data-testid="arabic" />
        <UntrustedText className="block" text="2026: 12.50" data-testid="none" />
      </>,
    )
    await expect.element(page.getByTestId('english')).toHaveStyle({ direction: 'ltr' })
    await expect.element(page.getByTestId('arabic')).toHaveStyle({ direction: 'rtl' })
    await expect.element(page.getByTestId('none')).toHaveStyle({ direction: 'rtl' })
  })
})

/** What a person sees from left to right: each letter with its place. Needs text on one line. */
function seen(element: Element): string {
  const letters: { at: number; letter: string }[] = []
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.parentElement?.closest('.sr-only')) continue
    const text = node.textContent ?? ''
    for (let at = 0; at < text.length; at++) {
      const range = document.createRange()
      range.setStart(node, at)
      range.setEnd(node, at + 1)
      const { left, width } = range.getBoundingClientRect()
      letters.push({ at: left + width / 2, letter: text[at] as string })
    }
  }
  return letters
    .sort((a, b) => a.at - b.at)
    .map(({ letter }) => letter)
    .join('')
}

const RLO = '\u202E'
const DOMAIN = 'example.com'
const SAMPLES: readonly (readonly [string, string])[] = [
  ['an override', `invoice${RLO}fdp.exe`],
  ['an isolate from right to left', 'pay\u2067exe.pdf\u2069now'],
  ['an isolate from left to right', 'pay\u2066exe.pdf\u2069now'],
  ['an isolate that is never closed', 'pay\u2068exe.pdf'],
  ['Arabic before Latin', 'فاتورة invoice.exe'],
  ['Latin before Arabic', 'invoice فاتورة.exe'],
  ['an override before Arabic', `${RLO}فاتورة.pdf`],
]

describe('hostile text on a page from right to left', () => {
  const look = async (children: ReactNode, language: string): Promise<string> => {
    const mounted = arabic(language)
    const view = render(
      <MinervaProviders i18n={mounted}>
        {
          <div data-testid="sample" className="w-max whitespace-nowrap">
            {children}
          </div>
        }
      </MinervaProviders>,
    )
    await expect.element(page.getByTestId('sample')).toBeVisible()
    const text = seen(page.getByTestId('sample').element().querySelector('bdi') as Element)
    view.unmount()
    return text
  }

  it.each(SAMPLES)('shows %s exactly as on a page from left to right', async (_name, text) => {
    const there = await look(<UntrustedText text={text} />, 'en')
    expect(await look(<UntrustedText text={text} />, 'ar')).toBe(there)
    // Every direction character is a marker that people can read.
    for (const [hidden] of text.matchAll(/[\u202A-\u202E\u2066-\u2069]/g)) expect(there).toContain(`U+${hidden.charCodeAt(0).toString(16).toUpperCase()}`)
  })

  it('never shows the name of the file reversed', async () => {
    expect(await look(<UntrustedText text={`invoice${RLO}fdp.exe`} />, 'ar')).toBe(['invoice', 'U+202E', 'fdp.exe'].join(''))
  })

  it.each([
    ['an override in the path', 'https://example.com/\u202Egnp.exe', 'https://example.com/%E2%80%AEgnp.exe'],
    ['an isolate in the path', 'https://example.com/\u2067moc.knab\u2069', `https://${DOMAIN}/%E2%81%A7moc.knab%E2%81%A9`],
    ['a port and a query', 'https://example.com:8080/a?b=1', 'https://example.com:8080/a?b=1'],
    ['an Arabic name before a Latin one', 'https://\u0645\u0635\u0631.example.com/login', 'https://xn--wgbh1c.example.com/login'],
  ])('shows an address with %s from left to right', async (_name, url, expected) => {
    expect(await look(<UntrustedUrl url={url} copyable={false} />, 'ar')).toBe(expected)
    expect(await look(<UntrustedUrl url={url} copyable={false} />, 'en')).toBe(await look(<UntrustedUrl url={url} copyable={false} />, 'ar'))
  })

  it.each([
    ['an override', `a${RLO}moc.knab@${DOMAIN}`],
    ['an Arabic name', `مدير@${DOMAIN}`],
  ])('ends an email address with %s with its domain', async (_name, address) => {
    const end = `@${DOMAIN}`
    expect((await look(<UntrustedEmailAddress address={address} />, 'ar')).slice(-end.length)).toBe(end)
  })
})

describe('the words in Arabic', () => {
  const title = (): HTMLElement => find('[data-slot="untrusted-text"]')

  it.each([
    ['ar', 'right'],
    ['en', 'left'],
  ])('puts the English title of a meeting at the side where a line starts: %s', async (language, side) => {
    show(<WeekCalendar weekStart="2026-11-02" meetings={[{ id: '1', title: 'Standup', start: '2026-11-02T10:00', end: '2026-11-02T12:00' }]} />, language)
    await expect.element(page.getByText('Standup').first()).toBeVisible()
    expect(getComputedStyle(title()).textAlign).toBe(side)
  })

  it('has room for the names of the days on a phone', async () => {
    show(
      <div style={{ width: 240 }}>
        <ActivityCalendar month="2026-12" totals={{}} />
      </div>,
    )
    await expect.element(page.getByRole('table')).toBeVisible()
    const names = [...document.querySelectorAll('[data-slot="activity-weekday"]')]
    expect(names.map((name) => name.lastElementChild?.textContent).join(' ')).toBe('ن ث ر خ ج س ح')
    expect(names[0]?.firstElementChild?.textContent).toBe('الاثنين')
    for (const name of names) expect(name.scrollWidth).toBeLessThanOrEqual(name.clientWidth)
  })
})
