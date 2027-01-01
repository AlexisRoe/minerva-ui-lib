import { Alert, AlertDescription, AlertTitle } from 'minerva-ui-lib/components/alert'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from 'minerva-ui-lib/components/breadcrumb'
import { Button } from 'minerva-ui-lib/components/button'
import { Card, CardContent } from 'minerva-ui-lib/components/card'
import { Direction } from 'minerva-ui-lib/components/direction'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from 'minerva-ui-lib/components/dropdown-menu'
import { Text } from 'minerva-ui-lib/components/text'
import { UntrustedText } from 'minerva-ui-lib/security'
import { expect, screen, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Direction',
  component: Direction,
  parameters: { layout: 'centered', grounds: ['light', 'dark'], a11y: { context: 'body' } },
})

const RLO = '\u202E'

/** A message in Arabic in an English app. Only this part turns around, and with it the menu that opens from it. */
export const OnPaper = meta.story({
  name: 'A part in Arabic',
  globals: { ground: 'light' },
  render: () => (
    <div className="flex w-80 max-w-full flex-col gap-4">
      <Text>This is what people in Cairo receive:</Text>
      <Direction language="ar" className="flex flex-col items-start gap-4">
        <Alert variant="warning">
          <AlertTitle>رسالة مشبوهة</AlertTitle>
          <AlertDescription>لا تفتح الرابط. أبلغ فريق الأمن.</AlertDescription>
        </Alert>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="secondary" />}>خيارات</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>نسخ</DropdownMenuItem>
            <DropdownMenuItem>حذف</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Direction>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const part = canvasElement.querySelector('[data-slot=direction]') as HTMLElement
    await expect(part).toHaveAttribute('dir', 'rtl')
    await expect(part).toHaveAttribute('lang', 'ar')
    await expect(document.documentElement).toHaveAttribute('dir', 'ltr')
    await userEvent.click(within(part).getByRole('button'))
    const menu = await screen.findByRole('menu')
    await expect(getComputedStyle(menu).direction).toBe('rtl')
    await expect(Math.round(menu.getBoundingClientRect().right)).toBe(
      Math.round(within(part).getByRole('button', { hidden: true }).getBoundingClientRect().right),
    )
  },
})

/** The same part in the dark mode. */
export const OnMidnight = OnPaper.extend({ name: 'A part in Arabic, dark', globals: { ground: 'dark' } })

/** The other way round: an English part on a page from right to left. Its arrows point to the right again. */
export const EnglishInside = meta.story({
  name: 'A part in English, in an Arabic app',
  globals: { direction: 'rtl' },
  render: () => (
    <Direction language="en">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/reports">Reports</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>December</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    </Direction>
  ),
  play: async ({ canvasElement }) => {
    const [first, last] = [within(canvasElement).getByText('Reports'), within(canvasElement).getByText('December')]
    await expect(first.getBoundingClientRect().right).toBeLessThan(last.getBoundingClientRect().left)
    await expect(getComputedStyle(canvasElement.querySelector('svg') as SVGElement).rotate).toBe('none')
  },
})

/** Text that somebody wrote needs no `Direction`: each block decides by its own first letter. */
export const TextBlocks = meta.story({
  name: 'Text that decides for itself',
  render: () => (
    <Card className="w-80 max-w-full">
      <CardContent className="flex flex-col gap-4">
        <Text dir="auto">الرجاء تحويل المبلغ اليوم.</Text>
        <Text dir="auto">Please send the amount today.</Text>
        <UntrustedText className="block" text={`فاتورة${RLO}fdp.exe`} />
      </CardContent>
    </Card>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(getComputedStyle(canvas.getByText(/تحويل/)).direction).toBe('rtl')
    await expect(getComputedStyle(canvas.getByText(/Please/)).direction).toBe('ltr')
    await expect(getComputedStyle(canvasElement.querySelector('[data-slot=untrusted-text]') as HTMLElement).direction).toBe('rtl')
    await expect(canvas.getByText('U+202E')).toBeVisible()
  },
})
