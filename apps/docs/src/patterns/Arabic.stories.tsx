import { Alert, AlertAction, AlertDescription, AlertTitle } from 'minerva-ui-lib/components/alert'
import { Badge } from 'minerva-ui-lib/components/badge'
import { Button } from 'minerva-ui-lib/components/button'
import { DatePicker } from 'minerva-ui-lib/components/date-picker'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from 'minerva-ui-lib/components/dropdown-menu'
import { EventList } from 'minerva-ui-lib/components/event-list'
import { Field, FieldDescription, FieldLabel } from 'minerva-ui-lib/components/field'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Input } from 'minerva-ui-lib/components/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'minerva-ui-lib/components/tabs'
import { Text } from 'minerva-ui-lib/components/text'
import { Textarea } from 'minerva-ui-lib/components/textarea'
import { ActivityCalendar } from 'minerva-ui-lib/minerva/activity-calendar'
import { UntrustedEmailAddress, UntrustedText } from 'minerva-ui-lib/security'
import type { ReactElement } from 'react'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

/*
 * The words of an app in Arabic, with Latin names and addresses between them. The other stories have
 * English words of their own, also when the language is Arabic.
 */
const meta = preview.meta({ title: 'Patterns/Arabic', tags: ['!autodocs'], parameters: { a11y: { context: 'body' } } })

function Page(): ReactElement {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-4">
      <Heading level={1} size="h3">
        ثلاث رسائل تنتظر قرارك اليوم
      </Heading>
      <Text>هذه هي الرسائل التي أبلغ عنها الزملاء. ابدأ بالرسائل المشبوهة، ثم قرر ما يجب فعله.</Text>
      <ul className="flex list-none flex-wrap gap-2">
        <Badge render={<li />}>جديد</Badge>
        <Badge variant="suspicious" render={<li />}>
          مشبوه
        </Badge>
        <Badge variant="warning" render={<li />}>
          تحذير
        </Badge>
      </ul>
      <div className="flex flex-wrap gap-2">
        <Button>الإبلاغ عن الرسالة</Button>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="secondary" />}>إجراءات أخرى</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>نسخ عنوان المرسل</DropdownMenuItem>
            <DropdownMenuItem>إرسال الرسالة إلى فريق أمن المعلومات</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">حذف</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <Alert variant="suspicious" role="note">
        <AlertTitle>هذه الرسالة مشبوهة</AlertTitle>
        <AlertDescription>
          يقود الرابط إلى صفحة تطلب كلمة المرور. المرسل هو <UntrustedEmailAddress address="service@parcel.example.com" />، وليس شركة الشحن.
        </AlertDescription>
        <AlertAction>
          <Button variant="secondary">عرض النتائج</Button>
        </AlertAction>
      </Alert>
      <Text>
        الموضوع: <UntrustedText text="Your parcel is waiting" />
      </Text>
      <Field>
        <FieldLabel>عنوان المساعدة</FieldLabel>
        <Input type="email" defaultValue="help@example.com" />
        <FieldDescription>يكتب الموظفون إلى هذا العنوان.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>تاريخ البلاغ</FieldLabel>
        <DatePicker defaultValue="2026-10-01" today="2026-10-14" />
      </Field>
      <Field>
        <FieldLabel>ملاحظة</FieldLabel>
        <Textarea defaultValue="اتصلت بي Lena Brandt بخصوص هذه الرسالة." />
      </Field>
      <Tabs defaultValue="message">
        <TabsList aria-label="تفاصيل الرسالة">
          <TabsTrigger value="message">النص</TabsTrigger>
          <TabsTrigger value="headers">الترويسات</TabsTrigger>
          <TabsTrigger value="links">الروابط</TabsTrigger>
        </TabsList>
        <TabsContent value="message">طردك في انتظارك.</TabsContent>
      </Tabs>
      <ActivityCalendar month="2026-12" totals={{ '2026-12-01': 2, '2026-12-03': 11, '2026-12-17': 12 }} selected="2026-12-17" />
      <EventList
        timeZone="Europe/Berlin"
        today="2026-12-23"
        events={[{ id: '1', at: '2026-12-23T09:44:00Z', who: 'Robin Sommer', what: 'نقل 20 رسالة إلى الحجر' }]}
      />
    </main>
  )
}

/** At 320px, as in the task pane of Outlook. */
export const Narrow = meta.story({
  name: 'At 320px',
  globals: { language: 'ar', viewport: { value: 'w320', isRotated: false } },
  render: () => <Page />,
  play: async ({ canvas }) => {
    const root = document.documentElement
    await expect([root.lang, root.dir]).toEqual(['ar', 'rtl'])
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth)
    // The comma of the language, also where the library puts two parts together.
    await expect(canvas.getByRole('heading', { name: 'اليوم، 23 ديسمبر' })).toBeVisible()
    // Arabic has a form of its own for 11 to 99.
    await expect(canvas.getAllByText('17 ديسمبر: 12 بلاغًا').at(-1)).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'إجراءات أخرى' }))
    const menu = await within(document.body).findByRole('menu')
    await waitFor(() => expect(menu).toBeVisible())
    await expect(getComputedStyle(menu).direction).toBe('rtl')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(menu).not.toBeInTheDocument())
  },
})

/** The same in the dark mode. */
export const Dark = Narrow.extend({ name: 'Dark', globals: { ground: 'dark' } })
