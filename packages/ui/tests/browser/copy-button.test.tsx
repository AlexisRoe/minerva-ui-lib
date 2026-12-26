/* The parts of CopyButton that need real keys, a real mouse and a real layout. */

import { MinervaProviders } from 'minerva-ui-lib/app'
import { CodeBlock } from 'minerva-ui-lib/components/code-block'
import { CopyButton } from 'minerva-ui-lib/components/copy-button'
import { Dialog, DialogContent, DialogTitle } from 'minerva-ui-lib/components/dialog'
import { UntrustedUrl } from 'minerva-ui-lib/security'
import { createRef, type ReactNode, StrictMode } from 'react'
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import './media.css'
import { render as renderNode, testI18n } from './render.tsx'

const REFUSED = 'Not copied. Select the text and copy it.'
// Invented. Spaces, lines, markup and hidden characters all have to survive.
const HOSTILE = ['  <b>bold</b>', '\tthe \u202E file ', 'a \u200B gap  '].join('\n')

const render = (node: ReactNode) =>
  renderNode(
    <StrictMode>
      <MinervaProviders i18n={testI18n()} toast={false}>
        {node}
      </MinervaProviders>
    </StrictMode>,
  )
const button = () => page.getByRole('button')
const status = () => page.getByRole('status')
const pretend = (clipboard: unknown): void => void Object.defineProperty(navigator, 'clipboard', { value: clipboard, configurable: true })
const refuse = () => Promise.reject(new DOMException('Denied', 'NotAllowedError'))
let writeText = vi.fn<(text: string) => Promise<void>>()

const settled = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))

/** Every text the status region had, one after the other. */
async function listen(): Promise<string[]> {
  await expect.element(status()).toBeInTheDocument()
  const said: string[] = []
  const region = status().element()
  new MutationObserver(() => said.push(region.textContent)).observe(region, { childList: true, characterData: true, subtree: true })
  return said
}

beforeEach(async () => {
  await page.viewport(1280, 800)
  writeText = vi.fn(async () => undefined)
  pretend({ writeText })
})
afterEach(() => {
  Reflect.deleteProperty(navigator, 'clipboard')
  vi.restoreAllMocks()
})

describe('copying', () => {
  it.each([
    ['the mouse', () => userEvent.click(button())],
    [
      'Enter',
      async () => {
        await userEvent.tab()
        await userEvent.keyboard('{Enter}')
      },
    ],
    [
      'Space',
      async () => {
        await userEvent.tab()
        await userEvent.keyboard(' ')
      },
    ],
  ])('copies exactly the value with %s', async (_with, press) => {
    render(<CopyButton value={HOSTILE}>Copy text</CopyButton>)
    await expect.element(button()).toBeInTheDocument()
    await press()
    await expect.element(status()).toHaveTextContent('Copied.')
    expect(writeText.mock.calls).toEqual([[HOSTILE]])
  })

  it('asks a function for the value when somebody presses, not before', async () => {
    const value = vi.fn(() => 'made now')
    render(<CopyButton value={value}>Copy text</CopyButton>)
    await expect.element(button()).toBeInTheDocument()
    expect(value).not.toHaveBeenCalled()
    await userEvent.click(button())
    await expect.poll(() => writeText.mock.calls).toEqual([['made now']])
  })

  it('says so when the function fails, and lets the app see the error', async () => {
    // React passes it on, and the browser writes it to the console.
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const seen = vi.fn((event: ErrorEvent) => event.preventDefault())
    window.addEventListener('error', seen, { once: true })
    const value = vi.fn((): string => {
      throw new Error('No text')
    })
    render(<CopyButton value={value}>Copy text</CopyButton>)
    await userEvent.click(button())
    await expect.element(status()).toHaveTextContent(REFUSED)
    expect(seen).toHaveBeenCalledOnce()
    expect(writeText).not.toHaveBeenCalled()
    // The next try works.
    value.mockReturnValue('made now')
    await userEvent.click(button())
    await expect.element(status()).toHaveTextContent('Copied.')
  })

  it('calls onCopied after a success only', async () => {
    const onCopied = vi.fn()
    writeText.mockImplementationOnce(refuse)
    render(
      <CopyButton value="4711" onCopied={onCopied}>
        Copy text
      </CopyButton>,
    )
    await userEvent.click(button())
    await expect.element(status()).toHaveTextContent(REFUSED)
    expect(onCopied).not.toHaveBeenCalled()
    await userEvent.click(button())
    await expect.poll(() => onCopied.mock.calls).toEqual([[]])
  })

  it('passes the props and the ref of a button on, and the app can stop the copy', async () => {
    const ref = createRef<HTMLButtonElement>()
    render(
      <CopyButton ref={ref} value="4711" variant="ghost" aria-describedby="hint" onClick={(event) => event.preventDefault()}>
        Copy text
      </CopyButton>,
    )
    await userEvent.click(button())
    expect(ref.current).toBe(button().element())
    expect(ref.current?.getAttribute('aria-describedby')).toBe('hint')
    expect(ref.current?.dataset.variant).toBe('ghost')
    expect(writeText).not.toHaveBeenCalled()
  })

  it('does nothing while it is disabled', async () => {
    render(
      <CopyButton disabled value="4711">
        Copy text
      </CopyButton>,
    )
    await expect.element(button()).toBeDisabled()
    ;(button().element() as HTMLElement).click()
    expect(writeText).not.toHaveBeenCalled()
  })

  it.each([
    ['works', async () => undefined],
    ['is refused', refuse],
  ])('leaves no trace of the value in the page or the console when it %s', async (_what, answer) => {
    const log = (['log', 'info', 'warn', 'error', 'debug'] as const).map((name) => vi.spyOn(console, name))
    writeText.mockImplementation(answer)
    render(<CopyButton value="secret-4711">Copy key</CopyButton>)
    await userEvent.click(button())
    await expect.element(status()).not.toHaveTextContent('')
    expect(document.documentElement.outerHTML).not.toContain('secret-4711')
    expect(JSON.stringify(log.map(({ mock }) => mock.calls))).not.toContain('secret-4711')
  })
})

describe('the message', () => {
  it('is said each time, also when the same thing happens twice', async () => {
    render(<CopyButton value="4711">Copy text</CopyButton>)
    const said = await listen()
    await userEvent.click(button())
    await expect.poll(() => said).toEqual(['Copied.'])
    await userEvent.click(button())
    await expect.poll(() => said).toEqual(['Copied.', '', 'Copied.'])
    writeText.mockImplementation(refuse)
    await userEvent.click(button())
    await userEvent.click(button())
    await expect.poll(() => said).toEqual(['Copied.', '', 'Copied.', '', REFUSED, '', REFUSED])
  })

  it('goes away after a few seconds, counted from the last try', async () => {
    render(<CopyButton value="4711">Copy text</CopyButton>)
    const said = await listen()
    // Only the timers of the component. React has to work in its own time in between.
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    onTestFinished(() => void vi.useRealTimers())
    const press = async (times: number): Promise<void> => {
      ;(button().element() as HTMLElement).click()
      await vi.waitUntil(() => said.filter((text) => text === 'Copied.').length === times)
      await settled()
    }
    await press(1)
    vi.advanceTimersByTime(4000)
    await press(2)
    vi.advanceTimersByTime(4000)
    await settled()
    expect(said).toEqual(['Copied.', '', 'Copied.'])
    vi.advanceTimersByTime(1500)
    await settled()
    expect(said).toEqual(['Copied.', '', 'Copied.', ''])
    // It comes back with the next try.
    await press(3)
  })

  it('stays until the next try when the browser refused', async () => {
    writeText.mockImplementationOnce(refuse)
    render(<CopyButton value="4711">Copy text</CopyButton>)
    await userEvent.click(button())
    await expect.element(status()).toHaveTextContent(REFUSED)
    await new Promise((resolve) => setTimeout(resolve, 6000))
    expect(status().element().textContent).toBe(REFUSED)
    await userEvent.click(button())
    await expect.element(status()).toHaveTextContent('Copied.')
  })

  it.each([
    [320, 'left', 'w-full'],
    [320, 'centre', 'flex flex-col items-center'],
    [1280, 'left', 'w-full'],
    [1280, 'centre', 'flex flex-col items-center'],
    [1280, 'right', 'flex justify-end'],
  ])('moves nothing at %ipx, %s', async (width, _where, layout) => {
    await page.viewport(width, 640)
    render(
      <div className="p-4">
        <div className={layout}>
          <CopyButton value="4711">Copy key</CopyButton>
        </div>
        <p id="below">What follows</p>
      </div>,
    )
    await expect.element(button()).toBeInTheDocument()
    await userEvent.hover(button())
    const places = (): string => JSON.stringify([button().element(), document.querySelector('#below') as Element].map((one) => one.getBoundingClientRect()))
    const before = places()
    await userEvent.click(button())
    await expect.element(status()).toHaveTextContent('Copied.')
    await expect.poll(places).toBe(before)
    writeText.mockImplementation(refuse)
    await userEvent.click(button())
    await expect.element(status()).toHaveTextContent(REFUSED)
    await expect.poll(places).toBe(before)
    // And the message fits.
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(width)
  })

  it('keeps its room out of the tree that screen readers read', async () => {
    render(<CopyButton value="4711">Copy key</CopyButton>)
    await expect.element(button()).toBeInTheDocument()
    expect(document.querySelector('[data-slot="copy-button"]')?.textContent).toBe('Copy key')
  })
})

describe('without the Clipboard API, as in a page without HTTPS', () => {
  beforeEach(() => pretend(undefined))
  /** What was selected when the browser was asked to copy. */
  const old = (): string[] => {
    const texts: string[] = []
    vi.spyOn(document, 'execCommand').mockImplementation(() => {
      const area = document.activeElement as HTMLTextAreaElement
      texts.push(area.value.slice(area.selectionStart, area.selectionEnd))
      return true
    })
    return texts
  }

  it('copies from a dialog, which holds the focus, and gives the focus back', async () => {
    const texts = old()
    render(
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>New key</DialogTitle>
          <CopyButton value="4711">Copy key</CopyButton>
        </DialogContent>
      </Dialog>,
    )
    const copy = page.getByRole('button', { name: 'Copy key' })
    await userEvent.click(copy)
    await expect.element(copy).toHaveFocus()
    await expect.poll(() => texts).toEqual(['4711'])
    await expect.element(page.getByText('Copied.')).toBeVisible()
  })

  it('copies the address of UntrustedUrl only in its defanged form', async () => {
    const texts = old()
    render(<UntrustedUrl url="https://login.example.com/reset" />)
    await userEvent.click(button())
    await expect.element(status()).toHaveTextContent('Copied in a form that does not open as a link.')
    expect(texts).toEqual(['hxxps://login[.]example[.]com/reset'])
  })
})

it('announces each copy of UntrustedUrl', async () => {
  render(<UntrustedUrl url="https://login.example.com/reset" />)
  const said = await listen()
  await userEvent.click(button())
  await userEvent.click(button())
  const text = 'Copied in a form that does not open as a link.'
  await expect.poll(() => said).toEqual([text, '', text])
  expect(writeText.mock.calls.flat()).toEqual(['hxxps://login[.]example[.]com/reset', 'hxxps://login[.]example[.]com/reset'])
})

describe('UntrustedUrl, when the browser refuses', () => {
  const field = () => page.getByRole('textbox', { name: 'Address that does not open as a link' })

  it('offers the defanged form, and one click or Tab selects all of it', async () => {
    writeText.mockImplementation(refuse)
    render(<UntrustedUrl url="https://login.example.com/reset" />)
    await expect.element(field()).not.toBeInTheDocument()
    await userEvent.click(button())
    await expect.element(status()).toHaveTextContent('Could not copy. Copy the address below by hand. It does not open as a link.')
    await expect.element(field()).toHaveValue('hxxps://login[.]example[.]com/reset')
    // The focus stays where the person is.
    await expect.element(button()).toHaveFocus()

    for (const reach of [() => userEvent.tab(), () => userEvent.click(field())]) {
      await reach()
      const input = field().element() as HTMLInputElement
      await expect.poll(() => input.value.slice(input.selectionStart ?? 0, input.selectionEnd ?? 0)).toBe('hxxps://login[.]example[.]com/reset')
      input.blur()
    }
  })

  it('keeps a hostile address in one line, as text that nobody can change', async () => {
    writeText.mockImplementation(refuse)
    const path = `${'a'.repeat(50_000)}/"><img src=x onerror=alert(1)>\u202E`
    render(
      <div className="w-72">
        <UntrustedUrl url={`https://evil.example/${path}`} />
      </div>,
    )
    await userEvent.click(button())
    await expect.element(field()).toHaveAttribute('readonly')
    const box = field().element().getBoundingClientRect()
    expect(box.width).toBeLessThanOrEqual(288)
    expect(box.height).toBeLessThanOrEqual(44)
    expect((field().element() as HTMLInputElement).value).toMatch(
      /^hxxps:\/\/evil\[\.\]example\/a{50000}\/%22%3E%3Cimg%20src=x%20onerror=alert\(1\)%3E%E2%80%AE$/,
    )
    expect(document.querySelector('img')).toBeNull()
  })

  it('takes the field away once copying works', async () => {
    writeText.mockImplementationOnce(refuse)
    render(<UntrustedUrl url="https://login.example.com/reset" />)
    await userEvent.click(button())
    await expect.element(field()).toBeInTheDocument()
    await userEvent.click(button())
    await expect.element(status()).toHaveTextContent('Copied in a form that does not open as a link.')
    await expect.element(field()).not.toBeInTheDocument()
  })
})

it('stands below the lines of a CodeBlock, which keep their size and their name', async () => {
  render(
    <CodeBlock aria-label="Public key" className="h-20 w-72" action={<CopyButton value="4711">Copy key</CopyButton>}>
      4711
    </CodeBlock>,
  )
  const lines = page.getByRole('group', { name: 'Public key' })
  await expect.element(lines).toBeInTheDocument()
  const box = lines.element().getBoundingClientRect()
  expect([box.width, box.height]).toEqual([288, 80])
  expect(button().element().getBoundingClientRect().top).toBe(box.bottom + 16)
  // Selecting everything in the box does not catch the words of the button.
  expect(lines.element().contains(button().element())).toBe(false)
})
