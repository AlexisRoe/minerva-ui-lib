/*
 * Drops files on the DropZone of a story, in the browser that is being checked. Only Chromium lets a
 * test drag a real file from the disk, so there it does that too: only then would the browser open
 * the file if the area did not stop it. In Firefox and WebKit the events are made by a script.
 */
import { fileURLToPath } from 'node:url'
import type { Locator, Page } from 'playwright'

const root = fileURLToPath(new URL('../../', import.meta.url))

const fail = (what: string): never => {
  throw new Error(`DropZone: ${what}`)
}

/** Drops invented files on an element with events made by a script. Says whether the page stopped each event. */
function dropMade(target: Locator, names: readonly string[]): Promise<boolean> {
  return target.evaluate((element, files) => {
    const dataTransfer = new DataTransfer()
    for (const name of files) dataTransfer.items.add(new File(['From: sender@example.com'], name))
    return ['dragenter', 'dragover', 'drop'].every((type) => {
      const event = new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer })
      element.dispatchEvent(event)
      return event.defaultPrevented
    })
  }, names)
}

/** Drags a file or a folder of this repository onto an element with the mouse. Chromium only. */
async function dropReal(page: Page, target: Locator, path: string): Promise<void> {
  const box = (await target.boundingBox()) ?? fail('the target cannot be seen')
  const session = await page.context().newCDPSession(page)
  for (const type of ['dragEnter', 'dragOver', 'drop'] as const)
    await session.send('Input.dispatchDragEvent', {
      type,
      x: box.x + box.width / 2,
      y: box.y + box.height / 2,
      data: { items: [], files: [`${root}${path}`], dragOperationsMask: 1 },
    })
  await session.detach()
}

const isChromium = (page: Page): boolean => page.context().browser()?.browserType().name() === 'chromium'

/** With a FileInput inside: a file arrives in `change` and in the form, from everywhere on the area, and a wrong one is refused. */
export async function checkDropZone(page: Page): Promise<void> {
  const area = page.locator('[data-slot=drop-zone]')
  const input = area.locator('input[type=file]')
  const status = area.getByRole('status')
  // The play function of the story ends with a refusal.
  await status.getByText('Nichts hinzugefügt').waitFor()
  const url = page.url()
  // Put the area into a form, as an app has it, and count what the app hears.
  await input.evaluate((element: HTMLInputElement) => {
    const form = document.createElement('form')
    form.id = 'form-of-the-check'
    document.body.append(form)
    element.setAttribute('form', form.id)
    element.addEventListener('change', () => {
      document.documentElement.dataset.changes = `${Number(document.documentElement.dataset.changes ?? 0) + 1}`
    })
  })
  const state = (): Promise<string> =>
    page.evaluate(() => {
      const form = document.querySelector<HTMLFormElement>('#form-of-the-check') as HTMLFormElement
      const sent = [...new FormData(form).values()].map((value) => (value as File).name)
      return `${document.documentElement.dataset.changes ?? 0}: ${sent.join(', ')}`
    })
  const expectState = async (wanted: string): Promise<void> => {
    const found = await state()
    if (found !== wanted) fail(`the form has "${found}", not "${wanted}"`)
  }

  for (const [place, target] of [area, area.getByRole('heading'), input].entries()) {
    if (!(await dropMade(target, [`report-${place}.eml`]))) fail('the browser would open the file')
    await expectState(`${place + 1}: report-${place}.eml`)
  }
  await dropMade(area, ['invoice.pdf'])
  await status.getByText('invoice.pdf').waitFor()
  await dropMade(area, ['first.eml', 'second.eml'])
  await status.getByText('Nichts hinzugefügt').waitFor()
  await expectState('3: report-2.eml')

  if (isChromium(page)) {
    await dropReal(page, area.getByRole('heading'), 'README.md')
    await status.getByText('README.md').waitFor()
    await dropReal(page, input, 'scripts')
    await status.getByText('Ein Ordner passt nicht').waitFor()
    await expectState('3: report-2.eml')
    await input.evaluate((element) => element.removeAttribute('accept'))
    await dropReal(page, input, 'README.md')
    await page.waitForFunction(() => document.documentElement.dataset.changes === '4')
    await expectState('4: README.md')
  }
  if (page.url() !== url) fail('the page went to the file')
}

/** With a button inside, switched off while the app is busy: the drop is ignored, and still does not open the file. */
export async function checkDropZoneButton(page: Page): Promise<void> {
  const area = page.locator('[data-slot=drop-zone]')
  const button = area.getByRole('button')
  await button.waitFor()
  const url = page.url()
  await page.evaluate(() => {
    document.documentElement.dataset.stays = 'yes'
  })
  if (!(await dropMade(area, ['report.eml']))) fail('the browser would open the file')
  // The button must not catch the drag: a switched-off control gives the page no events of it in Firefox.
  const caught = await button.evaluate((element) => {
    const { left, top, width, height } = element.getBoundingClientRect()
    return element.contains(document.elementFromPoint(left + width / 2, top + height / 2))
  })
  if (caught) fail('the switched-off button catches the drag')
  if (isChromium(page)) {
    await dropReal(page, button, 'README.md')
    await dropReal(page, area, 'README.md')
  }
  await page.waitForTimeout(300)
  const stays = await page.evaluate(() => document.documentElement.dataset.stays)
  if (page.url() !== url || stays !== 'yes') fail('the page went to the file')
}
