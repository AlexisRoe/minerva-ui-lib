/*
 * The parts of ActionBar that need real keys, a real mouse and a real scroll: what has the focus is
 * never behind the bar, nothing jumps, and the focus is never lost.
 */

import { ActionBar, ActionBarActions, ActionBarMessage } from 'minerva-ui-lib/components/action-bar'
import { Button } from 'minerva-ui-lib/components/button'
import { Checkbox } from 'minerva-ui-lib/components/checkbox'
import { Table, TableBody, TableCell, TableRow } from 'minerva-ui-lib/components/table'
import { BottomNav } from 'minerva-ui-lib/minerva/bottom-nav'
import { type ReactNode, StrictMode, useRef, useState } from 'react'
import { I18nextProvider } from 'react-i18next'
import { beforeEach, describe, expect, it, onTestFinished } from 'vitest'
import { cdp, page, userEvent } from 'vitest/browser'
import './media.css'
import { render as renderNode, testI18n } from './render.tsx'

const render = (node: ReactNode) =>
  renderNode(
    <StrictMode>
      <I18nextProvider i18n={testI18n()}>{node}</I18nextProvider>
    </StrictMode>,
  )

const rows = Array.from({ length: 20 }, (_, index) => `${4701 + index}`)

interface ListProps {
  initial?: readonly string[]
  /** Renders the bar only while something is selected, as an app might. */
  conditional?: boolean
  /** The action needs a moment, and its button is disabled meanwhile. */
  slow?: boolean
  /** The app moves the focus itself. */
  own?: boolean
  after?: ReactNode
}
function List({ initial = [], conditional = false, slow = false, own = false, after }: ListProps) {
  const [chosen, setChosen] = useState(initial)
  const [busy, setBusy] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  const other = useRef<HTMLButtonElement>(null)
  const finish = (): void => {
    setChosen([])
    setBusy(false)
    if (own) other.current?.focus()
  }
  const open = chosen.length > 0
  return (
    <div className="flex flex-col gap-4 p-4">
      <h1 ref={title}>Reports</h1>
      <Table aria-label="Reports">
        <TableBody>
          {rows.map((id) => (
            <TableRow key={id} data-selected={chosen.includes(id)}>
              <TableCell className="align-top">
                <Checkbox
                  aria-label={id}
                  checked={chosen.includes(id)}
                  onCheckedChange={(on) => setChosen(on ? [...chosen, id] : chosen.filter((one) => one !== id))}
                />
              </TableCell>
              <TableCell>
                <p>Your parcel is waiting</p>
                <p>The link asks for a password</p>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <button ref={other} type="button">
        Other
      </button>
      {(open || !conditional) && (
        <ActionBar aria-label="Selected reports" open={open} finalFocus={title}>
          <ActionBarMessage>{chosen.length} of 20 selected</ActionBarMessage>
          <ActionBarActions>
            <Button
              disabled={busy}
              onClick={() => {
                if (!slow) return finish()
                setBusy(true)
                setTimeout(finish, 150)
              }}
            >
              Release
            </Button>
          </ActionBarActions>
        </ActionBar>
      )}
      {after}
    </div>
  )
}

const box = (id: string): HTMLElement => page.getByRole('checkbox', { name: id }).element() as HTMLElement
const row = (id: string): HTMLElement => box(id).closest('tr') as HTMLElement
const bar = (): HTMLElement => document.querySelector('[data-slot="action-bar"]') as HTMLElement
const title = (): HTMLElement => page.getByRole('heading', { name: 'Reports' }).element() as HTMLElement
const ready = () => expect.element(page.getByRole('checkbox', { name: '4701' })).toBeInTheDocument()
const settled = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
const root = document.documentElement
/** Above the top edge of the bar, and below the top of the window. */
const isInView = (element: HTMLElement): boolean => {
  const { top, bottom } = element.getBoundingClientRect()
  return top >= -0.5 && bottom <= bar().getBoundingClientRect().top + 0.5
}

beforeEach(async () => {
  await page.viewport(320, 640)
  root.scrollTop = 0
  await userEvent.unhover(document.body)
})

describe('what has the focus', () => {
  it.each([320, 1280])('is a whole row above the bar, forwards and backwards, at %ipx', async (width) => {
    await page.viewport(width, 640)
    render(<List initial={['4701']} />)
    await ready()
    box('4701').focus()
    for (const id of rows.slice(1)) {
      await userEvent.tab()
      await settled()
      expect(document.activeElement).toBe(box(id))
      expect(isInView(row(id)), id).toBe(true)
    }
    for (const id of rows.toReversed().slice(1)) {
      await userEvent.tab({ shift: true })
      await settled()
      expect(document.activeElement).toBe(box(id))
      expect(isInView(row(id)), id).toBe(true)
    }
  })

  it('stays in view when the bar opens over it', async () => {
    render(<List />)
    await ready()
    // The last row in the window, where the bar is about to appear.
    const id = rows.findLast((one) => row(one).getBoundingClientRect().bottom <= window.innerHeight) as string
    box(id).focus({ preventScroll: true })
    await userEvent.keyboard(' ')
    await expect.element(page.getByRole('region', { name: 'Selected reports' })).toBeInTheDocument()
    expect(isInView(row(id))).toBe(true)
  })

  it('is in view in a box that scrolls by itself and has its own padding', async () => {
    render(
      <main className="h-100 overflow-y-auto pb-10">
        <List initial={['4701']} />
      </main>,
    )
    await ready()
    box('4701').focus()
    for (const id of rows.slice(1)) {
      await userEvent.tab()
      await settled()
      expect(isInView(row(id)), id).toBe(true)
    }
  })

  it('does not move under the mouse before the click has arrived', async () => {
    render(<List initial={['4701']} />)
    await ready()
    await settled()
    const edge = bar().getBoundingClientRect().top
    // Its checkbox can be seen, and the end of the row is behind the bar.
    const id = rows.find((one) => row(one).getBoundingClientRect().bottom > edge) as string
    root.scrollTop += box(id).getBoundingClientRect().bottom - edge + 4
    // Held as long as a person does.
    await userEvent.click(box(id), { delay: 100 })
    await expect.element(page.getByRole('checkbox', { name: id })).toBeChecked()
    await settled()
    expect(isInView(row(id))).toBe(true)
  })
})

describe('the content above', () => {
  it('does not move when the bar opens and closes, also at the end of the page', async () => {
    render(<List />)
    await ready()
    root.scrollTop = root.scrollHeight
    // In the window and far from the bar.
    const id = rows.find((one) => row(one).getBoundingClientRect().top >= 0) as string
    const before = row(id).getBoundingClientRect().top
    await userEvent.click(box(id))
    await expect.element(page.getByRole('region', { name: 'Selected reports' })).toBeInTheDocument()
    expect(row(id).getBoundingClientRect().top).toBeCloseTo(before, 0)
    // With the bar, the page is longer. Now the bar goes away at its very end. A click from the
    // script, because the mouse would scroll to the checkbox first.
    root.scrollTop = root.scrollHeight
    const last = row('4720').getBoundingClientRect().top
    box(id).click()
    await expect.element(page.getByRole('region', { name: 'Selected reports' })).not.toBeInTheDocument()
    await settled()
    expect(row('4720').getBoundingClientRect().top).toBeCloseTo(last, 0)
  })

  it('gives the page its own scroll padding back', async () => {
    root.style.scrollPaddingBottom = '7px'
    const { unmount } = render(<List initial={['4701']} />)
    await ready()
    expect(Number.parseFloat(root.style.scrollPaddingBottom)).toBeGreaterThan(bar().offsetHeight)
    unmount()
    expect(root.style.scrollPaddingBottom).toBe('7px')
    root.style.scrollPaddingBottom = ''
  })
})

describe('after an action', () => {
  it.each([
    ['the bar stays in the page', {}],
    ['the app removes the bar', { conditional: true }],
    ['the button was disabled meanwhile', { slow: true }],
  ] as const)('the focus is on the named target when %s', async (_, props) => {
    render(<List initial={['4701']} {...props} />)
    await ready()
    const action = page.getByRole('button', { name: 'Release' }).element() as HTMLElement
    action.focus()
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => document.activeElement).toBe(title())
    // Tab skips it, and goes on from there.
    expect(title().tabIndex).toBe(-1)
    await userEvent.tab()
    expect(document.activeElement).toBe(box('4701'))
  })

  it('the app may move the focus itself', async () => {
    render(<List initial={['4701']} own />)
    await ready()
    await userEvent.click(page.getByRole('button', { name: 'Release' }))
    await settled()
    expect(document.activeElement).toBe(page.getByRole('button', { name: 'Other' }).element())
  })

  it('the focus stays on the checkbox that closed the bar', async () => {
    render(<List initial={['4701']} />)
    await ready()
    box('4701').focus()
    await userEvent.keyboard(' ')
    await expect.element(page.getByRole('region', { name: 'Selected reports' })).not.toBeInTheDocument()
    expect(document.activeElement).toBe(box('4701'))
  })
})

describe('at the bottom of the window', () => {
  const nav = (
    <BottomNav aria-label="Main">
      <li>Reports</li>
    </BottomNav>
  )

  it('stands above BottomNav, and the focus above both', async () => {
    render(<List initial={['4701']} after={nav} />)
    await ready()
    await settled()
    const below = page.getByRole('navigation', { name: 'Main' }).element().getBoundingClientRect()
    expect(bar().getBoundingClientRect().bottom).toBeCloseTo(below.top - 12, 0)
    box('4701').focus()
    for (const id of rows.slice(1)) {
      await userEvent.tab()
      await settled()
      expect(isInView(row(id)), id).toBe(true)
    }
  })

  it.each([
    ['alone', undefined],
    ['above BottomNav', nav],
  ])('stays above the line that some phones draw at the bottom, %s', async (_, after) => {
    const phone = cdp() as unknown as { send: (method: string, params: { insets: { bottom?: number } }) => Promise<unknown> }
    await phone.send('Emulation.setSafeAreaInsetsOverride', { insets: { bottom: 34 } })
    onTestFinished(async () => {
      await phone.send('Emulation.setSafeAreaInsetsOverride', { insets: {} })
    })
    render(<List initial={['4701']} after={after} />)
    await ready()
    await settled()
    const { bottom } = bar().getBoundingClientRect()
    if (after === undefined) return expect(window.innerHeight - bottom).toBeCloseTo(34, 0)
    const below = page.getByRole('navigation', { name: 'Main' }).element().getBoundingClientRect()
    expect(window.innerHeight - below.bottom).toBeCloseTo(34, 0)
    expect(bottom).toBeCloseTo(below.top - 12, 0)
  })

  it('keeps its distance without BottomNav, on a phone and on a wide window', async () => {
    render(<List initial={['4701']} />)
    await ready()
    expect(window.innerHeight - bar().getBoundingClientRect().bottom).toBeCloseTo(12, 0)
    await page.viewport(1280, 800)
    await expect.poll(() => Math.round(window.innerHeight - bar().getBoundingClientRect().bottom)).toBe(16)
  })

  it('gives way to the content where the window is very small, as with a zoom of 400%', async () => {
    await page.viewport(320, 256)
    render(<List initial={['4701']} />)
    await ready()
    expect(bar().getBoundingClientRect().top).toBeGreaterThan(window.innerHeight)
    expect(root.style.scrollPaddingBottom).toBe('')
  })
})

it('is no landmark and takes no focus while there is nothing to decide', async () => {
  render(<List />)
  await ready()
  expect(bar().hasAttribute('aria-label')).toBe(false)
  expect(bar().hasAttribute('tabindex')).toBe(false)
  expect(bar().offsetHeight).toBe(0)
  await expect.element(page.getByRole('status')).toBeInTheDocument()
})
