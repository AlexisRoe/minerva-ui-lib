import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from 'minerva-ui-lib/components/pagination'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Pagination',
  component: Pagination,
  parameters: { layout: 'centered', grounds: ['light', 'dark'] },
})

async function check(canvasElement: HTMLElement): Promise<void> {
  const nav = within(within(canvasElement).getByRole('navigation', { name: 'Pagination' }))
  // Real links, not buttons, in the order people read them.
  const links = nav.getAllByRole('link')
  await expect(nav.queryByRole('button')).toBeNull()
  await expect(links).toHaveLength(5)
  await expect(links[0]).toHaveAccessibleName('Go to previous page')
  await expect(links[4]).toHaveAccessibleName('Go to next page')
  await expect(nav.getByRole('link', { current: 'page' })).toHaveTextContent('2')
  await expect(nav.getByText('More pages')).toBeInTheDocument()
  for (const link of links) {
    await userEvent.tab()
    await expect(link).toHaveFocus()
    await expect(link.getBoundingClientRect().width).toBeGreaterThanOrEqual(36)
  }
}

/** A long list with an address for each page. `isActive` marks the page people are on. */
export const OnPaper = meta.story({
  name: 'In the middle',
  globals: { ground: 'light' },
  render: () => (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="/reports?page=1" />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="/reports?page=1">1</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="/reports?page=2" isActive>
            2
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="/reports?page=3">3</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="/reports?page=3" />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
  play: async ({ canvasElement }) => check(canvasElement),
})

/** On the first page there is nothing before, so leave `PaginationPrevious` out. */
export const FirstPage = meta.story({
  name: 'First page',
  render: () => (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationLink href="/reports?page=1" isActive>
            1
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="/reports?page=2">2</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="/reports?page=3">3</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="/reports?page=2" />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.queryByRole('link', { name: 'Go to previous page' })).toBeNull()
    await expect(canvas.getByRole('link', { current: 'page' })).toHaveTextContent('1')
  },
})

/** On the last page there is nothing after, so leave `PaginationNext` out. */
export const LastPage = meta.story({
  name: 'Last page',
  render: () => (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="/reports?page=2" />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="/reports?page=1">1</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="/reports?page=2">2</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="/reports?page=3" isActive>
            3
          </PaginationLink>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.queryByRole('link', { name: 'Go to next page' })).toBeNull()
    await expect(canvas.getByRole('link', { current: 'page' })).toHaveTextContent('3')
  },
})

/** With many pages, show the first, the last and the ones around the current page. */
export const ManyPages = meta.story({
  name: 'Many pages',
  render: () => (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="/reports?page=11" />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="/reports?page=1">1</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="/reports?page=11">11</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="/reports?page=12" isActive>
            12
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="/reports?page=13">13</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="/reports?page=40">40</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="/reports?page=13" />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getAllByText('More pages')).toHaveLength(2)
    await expect(canvas.getByRole('link', { current: 'page' })).toHaveTextContent('12')
  },
})

/** When the order has a meaning, such as time: change the words with `text`, and `aria-label` with them. */
export const OwnWords = meta.story({
  name: 'Other words',
  render: () => (
    <Pagination aria-label="Reports">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="/reports?page=1" text="Newer" aria-label="Newer reports" />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="/reports?page=3" text="Older" aria-label="Older reports" />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
  play: async ({ canvasElement }) => {
    const nav = within(within(canvasElement).getByRole('navigation', { name: 'Reports' }))
    await expect(nav.getByRole('link', { name: 'Newer reports' })).toHaveTextContent('Newer')
    await expect(nav.getByRole('link', { name: 'Older reports' })).toHaveTextContent('Older')
  },
})

/** The same pages in the dark mode. */
export const OnMidnight = OnPaper.extend({ name: 'Dark', globals: { ground: 'dark' } })

/** The words of the library in German, which are longer, on the smallest phone. */
export const InGerman = OnPaper.extend({
  name: 'In German at 320px',
  tags: ['test-only'],
  globals: { language: 'de', viewport: { value: 'w320', isRotated: false } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Seitennavigation' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Zur nächsten Seite' })).toBeVisible()
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  },
})

/** The same in Spanish. */
export const InSpanish = InGerman.extend({
  name: 'In Spanish at 320px',
  globals: { language: 'es' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Paginación' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Ir a la página siguiente' })).toBeVisible()
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  },
})

/** The same in French. */
export const InFrench = InGerman.extend({
  name: 'In French at 320px',
  globals: { language: 'fr' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Pagination' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Aller à la page suivante' })).toBeVisible()
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  },
})

/** The same in Dutch. */
export const InDutch = InGerman.extend({
  name: 'In Dutch at 320px',
  globals: { language: 'nl' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Paginering' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Naar de volgende pagina' })).toBeVisible()
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  },
})

/** The same in Portuguese. */
export const InPortuguese = InGerman.extend({
  name: 'In Portuguese at 320px',
  globals: { language: 'pt' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('navigation', { name: 'Paginação' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Ir para a página seguinte' })).toBeVisible()
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  },
})

/** The same in Chinese. */
export const InChinese = InGerman.extend({
  name: 'In Chinese at 320px',
  globals: { language: 'zh' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('navigation', { name: /^分页导航$/ })).toBeVisible()
    await expect(canvas.getByRole('link', { name: /^前往下一页$/ })).toBeVisible()
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  },
})
