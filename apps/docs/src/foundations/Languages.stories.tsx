import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from 'minerva-ui-lib/components/pagination'
import { expect } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({ title: 'Foundations/Languages', tags: ['test-only', '!dev', '!autodocs'], parameters: { layout: 'centered' } })

const render = () => (
  <Pagination>
    <PaginationContent>
      <PaginationItem>
        <PaginationPrevious href="/reports?page=1" />
      </PaginationItem>
      <PaginationItem>
        <PaginationNext href="/reports?page=3" />
      </PaginationItem>
    </PaginationContent>
  </Pagination>
)

export const English = meta.story({
  render,
  play: async ({ canvas }) => {
    await expect(document.documentElement).toHaveAttribute('lang', 'en')
    await expect(canvas.getByRole('link', { name: 'Go to next page' })).toBeVisible()
  },
})

export const LongerWords = meta.story({
  render,
  globals: { language: 'en-XA' },
  play: async ({ canvas }) => {
    await expect(document.documentElement).toHaveAttribute('lang', 'en-XA')
    await expect(canvas.getByRole('link', { name: '[Góo tóo néext páagée]' })).toBeVisible()
  },
})
