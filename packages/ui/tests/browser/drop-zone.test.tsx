/* DropZone: what a drop does to the file input inside it, and to an app that must never get the file. */

import { MinervaProviders } from 'minerva-ui-lib/app'
import { Button } from 'minerva-ui-lib/components/button'
import { DropZone, type DropZoneProps } from 'minerva-ui-lib/components/drop-zone'
import { Field, FieldDescription, FieldLabel } from 'minerva-ui-lib/components/field'
import { FileInput, type FileInputProps } from 'minerva-ui-lib/components/file-input'
import { type ChangeEvent, type ReactNode, StrictMode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cdp, page, userEvent } from 'vitest/browser'
import './media.css'
import { render as renderNode, testI18n } from './render.tsx'

const render = (node: ReactNode, language = 'en') =>
  renderNode(
    <StrictMode>
      <MinervaProviders i18n={testI18n(language)} toast={false}>
        {node}
      </MinervaProviders>
    </StrictMode>,
  )

const email = (name = 'report.eml', type = 'message/rfc822') => new File(['From: sender@example.com'], name, { type })
const carry = (...files: File[]): DataTransfer => {
  const transfer = new DataTransfer()
  for (const file of files) transfer.items.add(file)
  return transfer
}
/** Sends one event of a drag, and says whether the page kept it from the browser, which would open the file. */
function drag(type: string, target: Element, dataTransfer: DataTransfer = carry(email()), relatedTarget: Element | null = null): boolean {
  const event = new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer, relatedTarget })
  target.dispatchEvent(event)
  return event.defaultPrevented
}
/** A whole drag, as the browser sends it. */
function drop(target: Element, ...files: File[]): void {
  const carried = carry(...files)
  drag('dragenter', target, carried)
  drag('dragover', target, carried)
  drag('drop', target, carried)
}

const zone = () => page.getByRole('group', { name: 'Drop an email here' })
const area = () => zone().element() as HTMLElement
const title = () => page.getByRole('heading', { name: 'Drop an email here' }).element()
const input = () => page.getByLabelText('Email file').element() as HTMLInputElement
const status = () => page.getByRole('status')
const says = (words: string) => expect.poll(() => status().element().textContent).toContain(words)
const names = () => [...(input().files ?? [])].map((file) => file.name)
const onChange = vi.fn<(names: string[]) => void>()

function Web({ zone: zoneProps, ...props }: FileInputProps & { zone?: Partial<DropZoneProps> }) {
  return (
    <DropZone title="Drop an email here" hint="One .eml or .msg file." {...zoneProps}>
      <Field name="email">
        <FieldLabel>Email file</FieldLabel>
        <FileInput
          accept=".eml,.msg"
          onChange={(event: ChangeEvent<HTMLInputElement>) => onChange([...(event.target.files ?? [])].map((file) => file.name))}
          {...props}
        />
        <FieldDescription>From your device.</FieldDescription>
      </Field>
    </DropZone>
  )
}
async function web(props: Parameters<typeof Web>[0] = {}): Promise<void> {
  render(<Web {...props} />)
  await expect.element(zone()).toBeVisible()
}

beforeEach(() => page.viewport(1280, 800))
afterEach(() => {
  onChange.mockReset()
  vi.restoreAllMocks()
})

describe('with a FileInput inside', () => {
  it.each([
    ['the area', area],
    ['the title', title],
    ['the label', () => page.getByText('Email file').element()],
    ['the input itself', input],
  ])('puts a file dropped on %s into the input, and tells the app once', async (_where, target) => {
    await web()
    drop(target(), email())
    expect(names()).toEqual(['report.eml'])
    expect(onChange.mock.calls).toEqual([[['report.eml']]])
    await expect.element(status()).toBeEmptyDOMElement()
  })

  it('sends the file with the form, and satisfies `required`', async () => {
    const sent = vi.fn()
    render(
      <form
        onSubmit={(event) => {
          event.preventDefault()
          sent((new FormData(event.currentTarget).get('email') as File).name)
        }}
      >
        <Web required />
        <Button type="submit">Send</Button>
      </form>,
    )
    await userEvent.click(page.getByRole('button', { name: 'Send' }))
    expect(sent).not.toHaveBeenCalled()
    expect(input().validity.valueMissing).toBe(true)
    drop(title(), email())
    expect(input().validity.valid).toBe(true)
    // The Field knows that somebody filled it in.
    await expect.element(page.getByLabelText('Email file')).toHaveAttribute('data-dirty')
    await expect.element(page.getByLabelText('Email file')).toHaveAttribute('data-filled')
    await userEvent.click(page.getByRole('button', { name: 'Send' }))
    expect(sent).toHaveBeenCalledWith('report.eml')
  })

  it('replaces the file with the one of the second drop', async () => {
    await web()
    drop(title(), email('first.eml'))
    drop(title(), email('second.eml'))
    expect(names()).toEqual(['second.eml'])
  })

  it('takes several files with `multiple`', async () => {
    await web({ multiple: true })
    drop(title(), email('first.eml'), email('second.msg', ''))
    expect(names()).toEqual(['first.eml', 'second.msg'])
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('works again after the form was reset, and forgets the refusal', async () => {
    render(
      <form>
        <Web />
        <Button type="reset">Start again</Button>
      </form>,
    )
    await expect.element(zone()).toBeVisible()
    drop(title(), email())
    drop(title(), email('invoice.pdf', 'application/pdf'))
    await says('invoice.pdf')
    await userEvent.click(page.getByRole('button', { name: 'Start again' }))
    expect(names()).toEqual([])
    await expect.element(status()).toBeEmptyDOMElement()
    drop(title(), email())
    expect(names()).toEqual(['report.eml'])
  })

  it('leaves a dragged text alone', async () => {
    await web()
    const text = new DataTransfer()
    text.setData('text/plain', 'report.eml')
    for (const type of ['dragenter', 'dragover', 'drop']) expect(drag(type, title(), text), type).toBe(false)
    await expect.element(zone()).not.toHaveAttribute('data-over')
    expect(onChange).not.toHaveBeenCalled()
  })
})

describe('a refused drop', () => {
  it('names the file that does not fit, in a live region, and keeps the file from before', async () => {
    await web()
    const region = status().element()
    drop(title(), email())
    drop(title(), email('invoice.pdf', 'application/pdf'))
    await says('Not added, because this kind of file does not fit: invoice.pdf')
    // The region was there before its words, or screen readers would say nothing.
    expect(status().element()).toBe(region)
    expect(names()).toEqual(['report.eml'])
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('refuses a second file without `multiple`', async () => {
    await web()
    drop(title(), email('first.eml'), email('second.eml'))
    await says('Nothing added. Drop only one file.')
    expect(names()).toEqual([])
    expect(onChange).not.toHaveBeenCalled()
  })

  it('takes the files that fit, and names the others, up to three', async () => {
    await web({ multiple: true })
    drop(title(), email(), ...['a', 'b', 'c', 'd', 'e'].map((name) => email(`${name}.pdf`, 'application/pdf')))
    expect(names()).toEqual(['report.eml'])
    await says('does not fit: a.pdf, b.pdf, c.pdf and 2 more')
  })

  it('refuses a folder, also if every file fits', async () => {
    await web({ accept: undefined })
    // A script cannot make a folder. `check:docs-csp` drops a real one.
    const original = DataTransferItem.prototype.webkitGetAsEntry
    DataTransferItem.prototype.webkitGetAsEntry = () => ({ isDirectory: true }) as FileSystemEntry
    try {
      drop(title(), new File([], 'emails'))
    } finally {
      DataTransferItem.prototype.webkitGetAsEntry = original
    }
    await says('Nothing added. A folder does not fit, so open it and choose a file.')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('says so if a program promised a file and none arrived', async () => {
    await web()
    const empty = new DataTransfer()
    vi.spyOn(empty, 'types', 'get').mockReturnValue(['Files'])
    expect(drag('drop', title(), empty)).toBe(true)
    await says('No file arrived.')
  })

  it('says the same words again after the same mistake', async () => {
    await web()
    drop(title(), email('invoice.pdf'))
    await says('invoice.pdf')
    const first = status().element().firstElementChild
    drop(title(), email('invoice.pdf'))
    await expect.poll(() => status().element().firstElementChild).not.toBe(first)
  })

  it('takes the words away once a file is picked by hand', async () => {
    await web()
    drop(title(), email('invoice.pdf'))
    await says('invoice.pdf')
    await userEvent.upload(input(), email())
    await expect.element(status()).toBeEmptyDOMElement()
  })

  it('shows a hostile name as text, with its hidden characters', async () => {
    await web()
    drop(title(), email(`<img src=x>${'\u202E'}lme.exe`, ''))
    await says('U+202E')
    await says('<img src=x>')
    expect(area().querySelector('img')).toBeNull()
  })

  it.each([
    ['de', 'Nicht hinzugefügt, weil diese Art von Datei nicht passt: invoice.pdf'],
    ['es', 'No se ha añadido, porque este tipo de archivo no se acepta: invoice.pdf'],
    ['fr', 'Non ajouté, car ce type de fichier ne convient pas\u00a0: invoice.pdf'],
    ['nl', 'Niet toegevoegd, omdat dit soort bestand niet geschikt is: invoice.pdf'],
    ['pt', 'Não adicionado, porque este tipo de ficheiro não é aceite: invoice.pdf'],
  ])('says it in %s', async (language, words) => {
    render(<Web />, language)
    await expect.element(zone()).toBeVisible()
    drop(title(), email('invoice.pdf'))
    await says(words)
  })
})

describe('with a button inside', () => {
  it('leaves the choice to the app, stops a drop, and never looks at the files', async () => {
    const choose = vi.fn()
    const files = vi.spyOn(DataTransfer.prototype, 'files', 'get')
    const items = vi.spyOn(DataTransfer.prototype, 'items', 'get')
    render(
      <DropZone title="Drop an email here">
        <Button onClick={choose}>Choose a file</Button>
      </DropZone>,
    )
    const button = page.getByRole('button', { name: 'Choose a file' })
    await userEvent.click(button)
    expect(choose).toHaveBeenCalledTimes(1)

    const carried = carry(email())
    files.mockClear()
    items.mockClear()
    for (const target of [area(), title(), button.element()])
      for (const type of ['dragenter', 'dragover', 'drop']) expect(drag(type, target, carried), type).toBe(true)
    expect(files).not.toHaveBeenCalled()
    expect(items).not.toHaveBeenCalled()
    expect(choose).toHaveBeenCalledTimes(1)
    await expect.element(status()).toBeEmptyDOMElement()
  })
})

describe('the highlight', () => {
  it('stays while the drag moves over the parts inside, and ends when it leaves', async () => {
    await web()
    const seen: (string | null)[] = []
    drag('dragenter', area())
    await expect.element(zone()).toHaveAttribute('data-over', 'true')
    new MutationObserver(() => seen.push(area().getAttribute('data-over'))).observe(area(), { attributes: true, attributeFilter: ['data-over'] })
    // Entering a part comes before leaving the one around it.
    let from: Element = area()
    for (const to of [title(), area(), input(), title(), area()]) {
      drag('dragenter', to, undefined, from)
      drag('dragleave', from, undefined, to)
      // The next event may take a while, and the person would see a gap.
      await new Promise((resolve) => setTimeout(resolve, 50))
      drag('dragover', to)
      await new Promise(requestAnimationFrame)
      from = to
    }
    expect(seen).toEqual([])
    drag('dragleave', area())
    await expect.element(zone()).not.toHaveAttribute('data-over')
  })

  it.each([
    ['a drop', () => drag('drop', title())],
    ['a drag that ends elsewhere', () => drag('dragend', document.body)],
    ['a drag that is already somewhere else', () => drag('dragenter', document.body)],
  ])('ends with %s', async (_what, end) => {
    await web()
    drag('dragenter', title())
    await expect.element(zone()).toHaveAttribute('data-over', 'true')
    end()
    await expect.element(zone()).not.toHaveAttribute('data-over')
  })

  it('is more than a colour, and needs no movement', async () => {
    await web()
    expect(getComputedStyle(area()).borderStyle).toBe('dashed')
    const { height } = area().getBoundingClientRect()
    drag('dragenter', title())
    await expect.element(zone()).toHaveAttribute('data-over', 'true')
    expect(getComputedStyle(area()).borderStyle).toBe('solid')
    expect(area().getBoundingClientRect().height).toBe(height)
  })

  it('has the colour of the theme in a contrast theme, and no transition with reduced motion', async () => {
    const session = cdp() as unknown as { send: (method: string, params: object) => Promise<unknown> }
    const emulate = (forced: string, motion: string) =>
      session.send('Emulation.setEmulatedMedia', {
        features: [
          { name: 'forced-colors', value: forced },
          { name: 'prefers-reduced-motion', value: motion },
        ],
      })
    await emulate('active', 'reduce')
    try {
      await web()
      const before = getComputedStyle(area()).borderColor
      drag('dragenter', title())
      await expect.element(zone()).toHaveAttribute('data-over', 'true')
      const { borderStyle, borderColor, transitionDuration } = getComputedStyle(area())
      expect(borderStyle).toBe('solid')
      expect(borderColor).not.toBe(before)
      expect(transitionDuration).toBe('0s')
    } finally {
      await emulate('none', 'no-preference')
    }
  })
})

describe('busy and switched off', () => {
  it.each([
    ['busy', { zone: { busy: true } }],
    ['disabled', { zone: { disabled: true } }],
    ['a disabled FileInput', { disabled: true }],
  ])('%s: ignores a drop, which still does not open the file', async (_what, props) => {
    await web(props)
    await expect.element(page.getByLabelText('Email file')).toBeDisabled()
    const carried = carry(email())
    for (const type of ['dragenter', 'dragover', 'drop']) {
      expect(drag(type, title(), carried), type).toBe(true)
      await new Promise(requestAnimationFrame)
      expect(area().hasAttribute('data-over'), type).toBe(false)
    }
    expect(names()).toEqual([])
    expect(onChange).not.toHaveBeenCalled()
    await expect.element(status()).toBeEmptyDOMElement()
  })

  it('ignores a drop while the fieldset around it is off', async () => {
    render(
      <fieldset disabled>
        <Web />
      </fieldset>,
    )
    await expect.element(zone()).toBeVisible()
    drop(title(), email())
    expect(names()).toEqual([])
  })

  it('tells assistive technology', async () => {
    await web({ zone: { busy: true, disabled: true } })
    await expect.element(zone()).toHaveAttribute('aria-busy', 'true')
    await expect.element(zone()).toHaveAttribute('aria-disabled', 'true')
  })

  it('catches a drag over a switched-off control, because Firefox gives no events there', async () => {
    await web({ disabled: true })
    const { left, top, width, height } = input().getBoundingClientRect()
    const hit = document.elementFromPoint(left + width / 2, top + height / 2)
    expect(hit).not.toBe(input())
    expect(area().contains(hit)).toBe(true)
  })
})

describe('without dragging', () => {
  it('is no stop for the Tab key itself. The input is, and keeps its name', async () => {
    await web()
    await userEvent.tab()
    expect(document.activeElement).toBe(input())
    await expect.element(zone()).toHaveAccessibleDescription('One .eml or .msg file.')
  })

  it.each(['{Enter}', ' '])('opens the window of the app with the key "%s"', async (key) => {
    const choose = vi.fn()
    render(
      <DropZone title="Drop an email here">
        <Button onClick={choose}>Choose a file</Button>
      </DropZone>,
    )
    await expect.element(zone()).toBeVisible()
    await userEvent.tab()
    await userEvent.keyboard(key)
    expect(choose).toHaveBeenCalledTimes(1)
  })
})

describe('the element', () => {
  it('passes its props on, and calls the handlers of the app too', async () => {
    const calls: string[] = []
    const ref = vi.fn()
    const note = (event: { type: string }) => void calls.push(event.type)
    await web({
      zone: { id: 'area', className: 'max-w-md', ref, level: 3, onDragEnter: note, onDragOver: note, onDrop: note, onDragLeave: note, onChange: note },
    })
    await expect.element(page.getByRole('heading', { level: 3, name: 'Drop an email here' })).toBeVisible()
    expect(area().id).toBe('area')
    expect(area().className).toContain('max-w-md')
    expect(ref).toHaveBeenCalledWith(area())
    drop(title(), email())
    drag('dragleave', title())
    expect(calls).toEqual(['dragenter', 'dragover', 'drop', 'change', 'dragleave'])
  })

  it('fits 320px with a long name', async () => {
    await page.viewport(320, 800)
    await web()
    drop(title(), email(`${'a'.repeat(200)}.pdf`))
    await says('aaa')
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  })
})
