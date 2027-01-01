import { Alert, AlertAction, AlertDescription, AlertTitle } from 'minerva-ui-lib/components/alert'
import { Badge } from 'minerva-ui-lib/components/badge'
import { Button } from 'minerva-ui-lib/components/button'
import { Card, CardContent, CardHeader, CardTitle } from 'minerva-ui-lib/components/card'
import { DatePicker } from 'minerva-ui-lib/components/date-picker'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from 'minerva-ui-lib/components/dropdown-menu'
import { Field, FieldDescription, FieldLabel } from 'minerva-ui-lib/components/field'
import { Heading } from 'minerva-ui-lib/components/heading'
import { SearchField } from 'minerva-ui-lib/components/search-field'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'minerva-ui-lib/components/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'minerva-ui-lib/components/tabs'
import { Text } from 'minerva-ui-lib/components/text'
import { UntrustedText } from 'minerva-ui-lib/security'
import type { ReactElement } from 'react'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

/*
 * The words of an app in Chinese, which has no spaces between words and no capitals. The other
 * stories have English words of their own, also when the language is Chinese.
 */
const meta = preview.meta({ title: 'Patterns/Chinese', tags: ['!autodocs'], parameters: { a11y: { context: 'body' } } })

function Page(): ReactElement {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-4">
      <Heading level={1} size="h3">
        今天有三封邮件需要您检查
      </Heading>
      <Text>这里列出了同事们举报的邮件。请先看标有“可疑”的邮件，再决定如何处理。</Text>
      <ul className="flex list-none flex-wrap gap-2">
        <Badge render={<li />}>新</Badge>
        <Badge variant="suspicious" render={<li />}>
          可疑
        </Badge>
        <Badge variant="warning" render={<li />}>
          警告
        </Badge>
        <Badge variant="info" render={<li />}>
          检查已通过
        </Badge>
        <Badge variant="outline" color="purple" render={<li />}>
          疑似网络钓鱼
        </Badge>
      </ul>
      <div className="flex flex-wrap gap-2">
        <Button>举报这封邮件</Button>
        <Button variant="secondary">稍后再处理</Button>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="secondary" />}>更多操作</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>复制发件人的地址</DropdownMenuItem>
            <DropdownMenuItem>将这封邮件转发给信息安全团队，并附上您的说明</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">删除</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <Alert variant="suspicious" role="note">
        <AlertTitle>这封邮件很可疑</AlertTitle>
        <AlertDescription>链接指向一个要求输入密码的页面。请不要点击，也不要回复。</AlertDescription>
        <AlertAction>
          <Button variant="secondary">查看检查结果</Button>
        </AlertAction>
      </Alert>
      <Field>
        <FieldLabel>搜索举报</FieldLabel>
        <SearchField defaultValue="包裹" />
        <FieldDescription>可以按主题、发件人或地址搜索。</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>举报日期</FieldLabel>
        <DatePicker defaultValue="2026-10-01" today="2026-10-14" />
      </Field>
      <Tabs defaultValue="message">
        <TabsList aria-label="邮件详情">
          <TabsTrigger value="message">正文</TabsTrigger>
          <TabsTrigger value="headers">邮件标头</TabsTrigger>
          <TabsTrigger value="links">链接</TabsTrigger>
        </TabsList>
        <TabsContent value="message">您的包裹正在等待领取，请在二十四小时内确认地址。</TabsContent>
      </Tabs>
      <Table layout="fixed">
        <TableHeader>
          <TableRow>
            <TableHead>主题</TableHead>
            <TableHead>发件人的地址</TableHead>
            <TableHead className="w-20">检查结果</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>
              <UntrustedText text="您的包裹无法投递，请尽快更新收货地址！" />
            </TableCell>
            <TableCell className="truncate">快递客服中心（自动发送，请勿回复）</TableCell>
            <TableCell>
              <Badge variant="suspicious">可疑</Badge>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <Card>
        <CardHeader>
          <CardTitle>如何识别可疑邮件</CardTitle>
        </CardHeader>
        <CardContent>
          <Text>先看发件人的地址，再看链接真正指向哪里。遇到“紧急”“立即”等字样时，请多想一想。</Text>
        </CardContent>
      </Card>
    </main>
  )
}

/** The lines of a text as the browser broke them. */
function linesOf(element: Element): string[] {
  const lines: string[] = []
  const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  let last: number | undefined
  for (let node = texts.nextNode(); node; node = texts.nextNode()) {
    for (const [index, sign] of [...(node.textContent ?? '')].entries()) {
      const range = document.createRange()
      range.setStart(node, index)
      range.setEnd(node, index + 1)
      const box = range.getBoundingClientRect()
      if (box.width === 0) continue
      const middle = box.top + box.height / 2
      if (last === undefined || Math.abs(middle - last) > box.height / 2) lines.push('')
      lines[lines.length - 1] += sign
      last = middle
    }
  }
  return lines
}

/** At 320px, as in the task pane of Outlook. */
export const Narrow = meta.story({
  name: 'At 320px',
  globals: { language: 'zh', viewport: { value: 'w320', isRotated: false } },
  render: () => <Page />,
  play: async ({ canvas, canvasElement }) => {
    await expect(document.documentElement).toHaveAttribute('lang', 'zh')
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth)
    // At 10px the strokes of a character run together.
    await expect(getComputedStyle(canvas.getByText(/检查已通过/)).fontSize).toBe('12px')
    await userEvent.click(canvas.getByRole('button', { name: /更多操作/ }))
    const menu = await within(document.body).findByRole('menu')
    await waitFor(() => expect(menu).toBeVisible())
    const labels = [...canvasElement.querySelectorAll('h1, h2, h3, button, th, [role=tab], [data-slot=badge]'), ...menu.querySelectorAll('[role=menuitem]')]
    await expect(labels.length).toBeGreaterThan(15)
    // No character stands alone in the last line, unless it is the whole label.
    await expect(labels.map(linesOf).filter((lines) => lines.length > 1 && lines.at(-1)?.trim().length === 1)).toEqual([])
    const all = [...labels, ...canvasElement.querySelectorAll('p, td')].flatMap(linesOf)
    await expect(all.filter((line) => /^[，。、；：？！”）]/.test(line))).toEqual([])
    await userEvent.keyboard('{Escape}')
  },
})

/** The same in the dark mode. */
export const Dark = Narrow.extend({ name: 'Dark', globals: { ground: 'dark' } })
