/*
 * Typing Chinese: people type sounds, and Enter chooses the characters. Chromium composes here itself,
 * told by its protocol, so the events are its own. No real input method takes part.
 */

import { MinervaProviders } from 'minerva-ui-lib/app'
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from 'minerva-ui-lib/components/combobox'
import { DatePicker } from 'minerva-ui-lib/components/date-picker'
import { Dialog, DialogContent, DialogTitle } from 'minerva-ui-lib/components/dialog'
import { Drawer, DrawerContent, DrawerTitle } from 'minerva-ui-lib/components/drawer'
import { Field, FieldError, FieldLabel } from 'minerva-ui-lib/components/field'
import { Input } from 'minerva-ui-lib/components/input'
import { NumberField, NumberFieldGroup, NumberFieldInput } from 'minerva-ui-lib/components/number-field'
import { SearchField, type SearchFieldProps } from 'minerva-ui-lib/components/search-field'
import { useDebounce } from 'minerva-ui-lib/hooks/use-debounce'
import { useKeyPress } from 'minerva-ui-lib/hooks/use-key-press'
import { CodeEditorView, HexView } from 'minerva-ui-lib/security'
import { type ReactNode, StrictMode, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cdp, page, userEvent } from 'vitest/browser'
import './media.css'
import { render as renderNode, testI18n } from './render.tsx'

const session = () => cdp() as unknown as { send: (method: string, params: object) => Promise<void> }
/** The sounds, underlined in the field while people look for the characters. */
const compose = (text: string) => session().send('Input.imeSetComposition', { text, selectionStart: text.length, selectionEnd: text.length })
/** The characters take the place of the sounds. */
const choose = (text: string) => session().send('Input.insertText', { text })
/** A key that the input method takes. Browsers report it with the code 229. */
const press = async (key: 'Enter' | 'Escape' | 'End'): Promise<void> => {
  await session().send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key, code: key, windowsVirtualKeyCode: 229 })
  await session().send('Input.dispatchKeyEvent', { type: 'keyUp', key, code: key, windowsVirtualKeyCode: 229 })
}

/** Chrome reports Enter before the characters arrive, and Safari afterwards. */
const confirm = {
  Chrome: async (text: string) => {
    await press('Enter')
    await choose(text)
  },
  Safari: async (text: string) => {
    await choose(text)
    await press('Enter')
  },
}
const browsers = ['Chrome', 'Safari'] as const

const sent = vi.fn()
afterEach(() => sent.mockReset())
const render = (node: ReactNode) =>
  renderNode(
    <StrictMode>
      <MinervaProviders i18n={testI18n('zh')}>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            sent()
          }}
        >
          {node}
        </form>
      </MinervaProviders>
    </StrictMode>,
  )
const focus = async (role: 'combobox' | 'searchbox' | 'textbox'): Promise<HTMLInputElement> => {
  await userEvent.click(page.getByRole(role))
  return page.getByRole(role).element() as HTMLInputElement
}
const settle = (time = 50) => new Promise((resolve) => setTimeout(resolve, time))

function Watch({ onEnter }: { onEnter: () => void }): ReactNode {
  if (useKeyPress('Enter')) onEnter()
  return <Input aria-label="姓名" />
}
function Controlled({ onChanged, ...props }: SearchFieldProps & { onChanged: (value: string) => void }): ReactNode {
  const [value, setValue] = useState('')
  const settled = useDebounce(value, 20)
  return (
    <>
      <SearchField
        aria-label="搜索"
        value={value}
        onValueChange={(next) => {
          onChanged(next)
          setValue(next)
        }}
        {...props}
      />
      <output>{settled}</output>
    </>
  )
}

describe.each(browsers)('Enter that chooses the characters, in the order of %s', (browser) => {
  it('sends no form and checks no Input', async () => {
    const validate = vi.fn(() => null)
    render(
      <Field name="name" validate={validate}>
        <FieldLabel>姓名</FieldLabel>
        <Input />
        <FieldError />
      </Field>,
    )
    const input = await focus('textbox')
    await compose('wang')
    await confirm[browser]('王')
    await settle()
    expect(input.value).toBe('王')
    expect(sent).not.toHaveBeenCalled()
    expect(validate).not.toHaveBeenCalled()
    await userEvent.keyboard('{Enter}')
    expect(sent).toHaveBeenCalledTimes(1)
  })

  it('chooses no option of a Combobox', async () => {
    const changed = vi.fn()
    render(
      <Combobox items={['王小明', '李雷']} autoHighlight onValueChange={changed}>
        <ComboboxInput aria-label="收件人" />
        <ComboboxContent>
          <ComboboxEmpty>没有结果</ComboboxEmpty>
          <ComboboxList>
            {(name: string) => (
              <ComboboxItem key={name} value={name}>
                {name}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>,
    )
    const input = await focus('combobox')
    await compose('li')
    // The sounds match nothing, and nobody has searched for them.
    await expect.element(page.getByRole('option', { name: '王小明' })).toBeVisible()
    await confirm[browser]('李')
    await settle()
    expect(input.value).toBe('李')
    expect(changed).not.toHaveBeenCalled()
    expect(sent).not.toHaveBeenCalled()
    await expect.element(page.getByRole('option', { name: '王小明' })).not.toBeInTheDocument()
    await userEvent.keyboard('{Enter}')
    expect(changed.mock.lastCall?.[0]).toBe('李雷')
  })

  it('does not finish a DatePicker', async () => {
    render(<DatePicker aria-label="日期" today="2026-10-14" />)
    const input = await focus('textbox')
    await compose('2026/2/31')
    await confirm[browser]('2026/2/31')
    await settle()
    expect(input.value).toBe('2026/2/31')
    await expect.element(page.getByText(/2026年2月只有28天/)).not.toBeInTheDocument()
    await userEvent.keyboard('{Enter}')
    await expect.element(page.getByText(/2026年2月只有28天/)).toBeVisible()
  })

  it('keeps the number of a NumberField', async () => {
    const changed = vi.fn()
    render(
      <NumberField defaultValue={7} locale="zh" onValueChange={changed}>
        <NumberFieldGroup>
          <NumberFieldInput aria-label="天数" />
        </NumberFieldGroup>
      </NumberField>,
    )
    const input = await focus('textbox')
    input.select()
    await compose('12')
    await confirm[browser]('12')
    await settle()
    expect(input.value).toBe('12')
    expect(changed.mock.lastCall?.[0]).toBe(12)
    expect(sent).not.toHaveBeenCalled()
  })

  it('does not go to the next line in CodeEditorView', async () => {
    render(<CodeEditorView title="邮件标头" text={`邮件\n${'x\n'.repeat(5000)}邮件`} />)
    const input = await focus('searchbox')
    await compose('youjian')
    await settle()
    // Nobody searches for the sounds.
    await expect.element(page.getByText(/行数：0/)).not.toBeInTheDocument()
    await confirm[browser]('邮件')
    await expect.element(page.getByText(/第1行，第1处，共2处/)).toBeVisible()
    expect(input.value).toBe('邮件')
    await userEvent.keyboard('{Enter}')
    await expect.element(page.getByText(/第5002行，第2处，共2处/)).toBeVisible()
  })

  it('goes to no place in HexView', async () => {
    render(<HexView fileName="invoice.pdf" bytes={new Uint8Array(1024)} />)
    await focus('textbox')
    await compose('jiu')
    await confirm[browser]('九')
    await settle()
    await expect.element(page.getByRole('textbox')).not.toBeInvalid()
    await userEvent.keyboard('{Enter}')
    await expect.element(page.getByRole('textbox')).toBeInvalid()
  })

  it('is no key for useKeyPress', async () => {
    const seen = vi.fn()
    render(<Watch onEnter={seen} />)
    await focus('textbox')
    await compose('wang')
    await confirm[browser]('王')
    await settle()
    expect(seen).not.toHaveBeenCalled()
    await userEvent.keyboard('{Enter}')
    expect(seen).toHaveBeenCalled()
  })
})

describe('Escape that drops the sounds', () => {
  it.each(['Dialog', 'Drawer'])('closes no %s', async (kind) => {
    const closed = vi.fn()
    render(
      kind === 'Dialog' ? (
        <Dialog defaultOpen onOpenChange={closed}>
          <DialogContent>
            <DialogTitle>收件人</DialogTitle>
            <Input aria-label="姓名" />
          </DialogContent>
        </Dialog>
      ) : (
        <Drawer defaultOpen onOpenChange={closed}>
          <DrawerContent>
            <DrawerTitle>收件人</DrawerTitle>
            <Input aria-label="姓名" />
          </DrawerContent>
        </Drawer>
      ),
    )
    await focus('textbox')
    await compose('wang')
    await press('Escape')
    await compose('')
    await settle()
    expect(closed).not.toHaveBeenCalled()
    await userEvent.keyboard('{Escape}')
    await vi.waitFor(() => expect(closed).toHaveBeenCalled())
  })

  it('keeps what was chosen in a Combobox, also while its list is closed', async () => {
    const changed = vi.fn()
    render(
      <Combobox items={['王小明', '李雷']} defaultValue="李雷" open={false} onValueChange={changed}>
        <ComboboxInput aria-label="收件人" />
      </Combobox>,
    )
    const input = await focus('combobox')
    await compose('li')
    await press('Escape')
    await settle()
    expect(changed).not.toHaveBeenCalled()
    await choose('李')
    expect(input.value).toBe('李雷李')
  })
})

describe('SearchField', () => {
  const changed = vi.fn()
  afterEach(() => changed.mockReset())

  it('searches for the characters, and never for the sounds', async () => {
    render(<Controlled onChanged={changed} />)
    const input = await focus('searchbox')
    for (const sounds of ['y', 'yo', 'you', 'youjian']) {
      await compose(sounds)
      await settle()
      expect(input.value).toBe(sounds)
    }
    expect(changed).not.toHaveBeenCalled()
    await expect.element(page.getByRole('status')).toHaveTextContent('')
    await choose('邮件')
    await expect.element(page.getByRole('status')).toHaveTextContent('邮件')
    expect(changed.mock.calls).toEqual([['邮件']])
    await compose('xiang')
    await choose('箱')
    expect(input.value).toBe('邮件箱')
    expect(changed.mock.calls).toEqual([['邮件'], ['邮件箱']])
  })

  it('says nothing when people drop the sounds', async () => {
    render(<Controlled onChanged={changed} />)
    const input = await focus('searchbox')
    await compose('you')
    await compose('')
    await settle()
    expect(input.value).toBe('')
    expect(changed).not.toHaveBeenCalled()
  })

  it('tells the app about the composition, and searches when the focus leaves', async () => {
    const [started, ended] = [vi.fn(), vi.fn()]
    render(<Controlled onChanged={changed} onCompositionStart={started} onCompositionEnd={ended} />)
    const input = await focus('searchbox')
    await compose('abc')
    expect(started).toHaveBeenCalledTimes(1)
    input.blur()
    await vi.waitFor(() => expect(changed.mock.calls).toEqual([['abc']]))
    expect(ended).toHaveBeenCalledTimes(1)
  })

  it('follows every letter on Android, where keyboards compose all words', async () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Linux; Android 16) Chrome/150.0')
    render(<Controlled onChanged={changed} />)
    await focus('searchbox')
    await compose('re')
    await compose('rep')
    expect(changed.mock.calls).toEqual([['re'], ['rep']])
    vi.restoreAllMocks()
  })
})
