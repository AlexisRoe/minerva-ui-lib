/* The parts of PageContents that need real scrolling, real keys and a real layout. */

import { PageContents, type PageContentsPart } from 'minerva-ui-lib/components/page-contents'
import { type ReactElement, type ReactNode, StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { I18nextProvider } from 'react-i18next'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import './media.css'
import { render as renderNode, testI18n } from './render.tsx'

const parts: readonly PageContentsPart[] = [
  { id: 'company', title: 'Company' },
  { id: 'messages', title: 'Messages', badge: 'Changed' },
  { id: 'größe', title: 'Storage' },
  { id: 'final', title: 'Final actions' },
]

const wrap = (node: ReactNode): ReactElement => (
  <StrictMode>
    <I18nextProvider i18n={testI18n()}>{node}</I18nextProvider>
  </StrictMode>
)
const render = (node: ReactNode) => renderNode(wrap(node))

/** Four parts. The last two are so short that they cannot reach the top of the window. */
function Sections(): ReactElement {
  return (
    <>
      <header className="h-40">Title</header>
      {parts.map(({ id, title }, index) => (
        <section key={id} id={id} aria-label={title} className={index < 2 ? 'h-[1500px]' : 'h-40'}>
          {title}
        </section>
      ))}
    </>
  )
}
const Page = (): ReactElement => (
  <div className="flex">
    <PageContents parts={parts} className="sticky top-0 w-64 self-start" />
    <div className="flex-1">
      <Sections />
    </div>
  </div>
)

const nav = () => page.getByRole('navigation', { name: 'On this page' })
const link = (name: string) => nav().getByRole('link', { name })
const marked = (): (string | null)[] => [...document.querySelectorAll('[aria-current="location"]')].map((element) => element.textContent)
const isMarked = (name: string) => expect.poll(marked).toEqual([name])
const pause = (time: number) => new Promise((resolve) => setTimeout(resolve, time))

beforeEach(() => page.viewport(1280, 800))
afterEach(() => {
  vi.unstubAllGlobals()
  window.scrollTo(0, 0)
  history.replaceState(null, '', location.pathname + location.search)
})

it('marks the first part before anybody scrolls, and then the part in view', async () => {
  render(<Page />)
  await isMarked('Company')
  window.scrollTo(0, 1000)
  await pause(100)
  expect(marked()).toEqual(['Company'])
  window.scrollTo(0, 1700)
  await isMarked('MessagesChanged')
  // From one end to the other in one step, past everything between.
  window.scrollTo(0, 0)
  await isMarked('Company')
})

it('follows the box that scrolls, when it is not the window', async () => {
  render(
    <div className="flex">
      <PageContents parts={parts} className="w-64" />
      <div data-testid="box" className="h-[600px] flex-1 overflow-y-auto">
        <Sections />
      </div>
    </div>,
  )
  await isMarked('Company')
  const box = page.getByTestId('box').element()
  box.scrollTop = 1700
  await isMarked('MessagesChanged')
  box.scrollTop = 0
  await isMarked('Company')
})

it('goes to a part by keyboard, and marks it even if it cannot reach the top', async () => {
  render(<Page />)
  await isMarked('Company')
  await userEvent.tab()
  await expect.element(link('Company')).toHaveFocus()
  await userEvent.tab()
  await userEvent.tab()
  await userEvent.keyboard('{Enter}')
  await isMarked('Storage')
  await expect.element(page.getByRole('region', { name: 'Storage' })).toBeInViewport()
  await pause(400)
  expect(marked()).toEqual(['Storage'])
  // People scroll on by themselves, so the place counts again.
  window.scrollTo(0, 200)
  await isMarked('Company')
})

it('reads a badge with its link', async () => {
  render(<Page />)
  await expect.element(link('Messages Changed')).toBeVisible()
})

it('keeps its links in the frame they are in', async () => {
  // Such as an add-in whose page sends links to the window around it.
  const base = document.createElement('base')
  base.target = '_parent'
  document.head.append(base)
  try {
    render(<Page />)
    await expect.element(link('Company')).toHaveAttribute('target', '_self')
  } finally {
    base.remove()
  }
})

it('is closed on a narrow screen, and opens by keyboard', async () => {
  await page.viewport(320, 640)
  render(<Page />)
  const trigger = nav().getByRole('button', { name: 'On this page' })
  await expect.element(trigger).toHaveAttribute('aria-expanded', 'false')
  expect(nav().getByRole('link').elements()).toHaveLength(0)
  await userEvent.tab()
  await expect.element(trigger).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  await expect.element(link('Final actions')).toBeVisible()
  expect(nav().getByRole('link').elements()).toHaveLength(4)
})

it('works as plain links without the observer', async () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  render(<Page />)
  await expect.element(link('Storage')).toBeVisible()
  // Pressed and looked up in the page itself, because Playwright needs the observer for both.
  ;(link('Storage').element() as HTMLElement).click()
  const storage = page.getByRole('region', { name: 'Storage' }).element()
  await expect.poll(() => storage.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight)
})

it('is a list of links from the server, with nothing marked', () => {
  const html = renderToString(wrap(<PageContents parts={parts} />))
  expect(html).toContain('#company')
  expect(html).not.toContain('aria-current')
})

it('marks nothing while none of the parts is on the page', async () => {
  render(<PageContents parts={parts} />)
  await expect.element(link('Company')).toBeVisible()
  await pause(100)
  expect(marked()).toEqual([])
})

it('leaves out a part that is not on the page yet, and still marks the others', async () => {
  render(
    <>
      <PageContents parts={[{ id: 'later', title: 'Later' }, ...parts]} className="fixed top-0" />
      <Sections />
    </>,
  )
  await isMarked('Company')
  window.scrollTo(0, 1700)
  await isMarked('MessagesChanged')
})

it('shows nothing without parts', async () => {
  render(
    <>
      <PageContents parts={[]} />
      <p>Text</p>
    </>,
  )
  await expect.element(page.getByText('Text')).toBeVisible()
  expect(nav().elements()).toHaveLength(0)
})
