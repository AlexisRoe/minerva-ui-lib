import { Heading } from 'minerva-ui-lib/components/heading'
import { PageContents } from 'minerva-ui-lib/components/page-contents'
import { Text } from 'minerva-ui-lib/components/text'
import type { ReactElement } from 'react'
import { expect, userEvent, waitFor } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures } from '../measure.ts'
import { atWidth, onMidnight } from '../views/frame.tsx'

const meta = preview.meta({ title: 'Components/PageContents', component: PageContents, parameters: { layout: 'padded', grounds: ['paper', 'night'] } })

const texts = [
  { id: 'company', title: 'Company', text: 'Employees see this in every answer to a report.' },
  { id: 'messages', title: 'Messages', text: 'What Minerva sends, and to whom.' },
  { id: 'storage', title: 'Storage', text: 'After this time Minerva deletes the email and keeps only the figures.' },
]

/** The parts it leads to. `name` keeps the ids of two examples on one page apart. */
function Parts({ name }: { name: string }): ReactElement {
  return (
    <div className="flex min-w-0 flex-col gap-12">
      {texts.map(({ id, title, text }) => (
        <section key={id} id={`${name}-${id}`} aria-labelledby={`${name}-${id}-title`} className="flex min-h-64 scroll-mt-8 flex-col gap-2">
          <Heading level={2} size="title" id={`${name}-${id}-title`}>
            {title}
          </Heading>
          <Text>{text}</Text>
        </section>
      ))}
    </div>
  )
}

/** Beside a long page. Give each part an `id`, and the contents the same `id` with the words of the heading. */
export const Light = meta.story({
  name: 'Beside a long page',
  globals: { ground: 'paper', ...atWidth.wide },
  render: () => (
    <div className="grid gap-8 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-12">
      <PageContents
        className="self-start lg:sticky lg:top-8"
        parts={[
          { id: 'long-company', title: 'Company' },
          { id: 'long-messages', title: 'Messages' },
          { id: 'long-storage', title: 'Storage' },
        ]}
      />
      <Parts name="long" />
    </div>
  ),
  play: async ({ canvas }) => {
    const link = (name: string): HTMLElement => canvas.getByRole('link', { name })
    await waitFor(() => expect(link('Company')).toHaveAttribute('aria-current', 'location'))
    await expectMeasures(link('Company'), { fill: '#000000', ink: '#FFFFFF', padding: '8px 12px' })
    await expect(link('Company').getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
    await userEvent.tab()
    await expect(link('Company')).toHaveFocus()
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(link('Messages')).toHaveAttribute('aria-current', 'location'))
    await expect(link('Company')).not.toHaveAttribute('aria-current')
  },
})

/** A badge says one word about a part, such as where a form has changes that are not saved. */
export const WithBadge = meta.story({
  name: 'With a badge',
  globals: atWidth.wide,
  render: () => (
    <div className="grid gap-8 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-12">
      <PageContents
        className="self-start lg:sticky lg:top-8"
        parts={[
          { id: 'badge-company', title: 'Company', badge: 'Changed' },
          { id: 'badge-messages', title: 'Messages', badge: 'Changed' },
          { id: 'badge-storage', title: 'Storage' },
        ]}
      />
      <Parts name="badge" />
    </div>
  ),
  play: async ({ canvas }) => {
    // The first one is marked, so the contrast check sees a badge on both grounds.
    await waitFor(() => expect(canvas.getByRole('link', { name: 'Company Changed' })).toHaveAttribute('aria-current', 'location'))
    await expect(canvas.getByRole('link', { name: 'Messages Changed' })).toBeVisible()
  },
})

/** On a phone it is closed, so that people see the page first. */
export const OnPhone = meta.story({
  name: 'On a phone',
  globals: atWidth.narrow,
  render: () => (
    <div className="flex flex-col gap-8">
      <PageContents
        parts={[
          { id: 'phone-company', title: 'Company', badge: 'Changed' },
          { id: 'phone-messages', title: 'Messages' },
          { id: 'phone-storage', title: 'Storage' },
        ]}
      />
      <Parts name="phone" />
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'On this page' })
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(canvas.queryByRole('link')).toBeNull()
    await userEvent.tab()
    await expect(trigger).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(canvas.getByRole('link', { name: 'Storage' })).toBeVisible())
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  },
})

/** The same contents in the dark mode. */
export const Dark = WithBadge.extend({ name: 'Dark', globals: onMidnight.wide })
