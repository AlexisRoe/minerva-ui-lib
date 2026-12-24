import { EmptyState, EmptyStateDescription, EmptyStateHeader, EmptyStateTitle } from 'minerva-ui-lib/components/empty-state'
import { ScrollArea, ScrollBar } from 'minerva-ui-lib/components/scroll-area'
import { SearchField } from 'minerva-ui-lib/components/search-field'
import * as icons from 'minerva-ui-lib/icons'
import { MailIcon, PaperclipIcon, SearchIcon } from 'minerva-ui-lib/icons'
import { useState } from 'react'
import { expect, userEvent } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { Page } from './parts.tsx'

const meta = preview.meta({ title: 'Foundations/Icons', parameters: { grounds: ['paper', 'night'] } })

const all = Object.entries(icons)

/** To find the icon you need. Type a part of its name. */
export const Searchable = meta.story({
  name: 'All icons',
  render: function AllIcons() {
    const [query, setQuery] = useState('')
    const found = all.filter(([name]) => name.toLowerCase().includes(query.trim().toLowerCase()))
    return (
      <Page title="Icons" intro="Every icon, at 20 and 16px with a 1.5px stroke. Import one by its name from minerva-ui-lib/icons.">
        <SearchField aria-label="Search icons" value={query} onValueChange={setQuery} className="max-w-sm" />
        <p role="status" className="text-label">
          {found.length === 1 ? '1 icon' : `${found.length} icons`}
        </p>
        {found.length === 0 ? (
          <EmptyState>
            <EmptyStateHeader>
              <EmptyStateTitle>No icon has this name</EmptyStateTitle>
              <EmptyStateDescription>Try a shorter word.</EmptyStateDescription>
            </EmptyStateHeader>
          </EmptyState>
        ) : (
          <ul className="grid list-none grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {found.map(([name, Icon]) => (
              <li key={name} className="flex items-center gap-3 rounded-lg bg-card p-3 text-label text-card-foreground shadow-card">
                <Icon size={20} />
                <Icon />
                <span className="min-w-0 wrap-anywhere">{name}</span>
              </li>
            ))}
          </ul>
        )}
      </Page>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(all.length)
    for (const svg of canvasElement.querySelectorAll('li svg')) {
      await expect(svg).toHaveAttribute('aria-hidden', 'true')
      // The stroke is 1.5px at both sizes: the drawing is 24 units wide.
      await expect((Number(svg.getAttribute('stroke-width')) * svg.getBoundingClientRect().width) / 24).toBeCloseTo(1.5)
    }
    await userEvent.type(canvas.getByRole('searchbox'), 'mail')
    await expect(canvas.getByRole('status')).toHaveTextContent('3 icons')
  },
})

/** Where the icon stands alone and means something, such as in a narrow column of a table. */
export const Labelled = meta.story({
  name: 'With a label',
  parameters: { layout: 'centered' },
  render: () => <PaperclipIcon label="Has an attachment" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Has an attachment' })).toBeVisible()
  },
})

/** Beside words that say the same. Leave out `label`, so screen readers don't say it twice. */
export const BesideWords = meta.story({
  name: 'Beside words',
  parameters: { layout: 'centered' },
  render: () => (
    <p className="flex items-center gap-2 text-label text-foreground">
      <PaperclipIcon />2 attachments
    </p>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('img')).toBeNull()
    await expect(canvas.getByText('2 attachments')).toBeVisible()
  },
})

/** 16 pixels in buttons, menus and lines of text. 20 pixels where the icon has more room, such as in a tile. */
export const Sizes = meta.story({
  name: 'Two sizes',
  parameters: { layout: 'centered' },
  render: () => (
    <div className="flex items-center gap-6 text-foreground">
      <SearchIcon />
      <MailIcon size={20} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const widths = [...canvasElement.querySelectorAll('svg')].map((icon) => icon.getBoundingClientRect().width)
    await expect(widths).toEqual([16, 20])
  },
})

/** Every file that `minerva-ui-lib icons` draws, here from Minerva's own mark. */
const files = Object.entries(
  import.meta.glob<string>('../../../../packages/ui/templates/public/**/*.{ico,png,svg}', { eager: true, query: '?url', import: 'default' }),
)
  .map(([path, url]) => ({ name: path.split('/public/')[1] ?? path, url }))
  .sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }))

/** What `minerva-ui-lib icons` makes for the browser tab, the home screen and Outlook, at real size. The dashed circle on the maskable icon is what a phone surely shows. */
export const AppIcons = meta.story({
  name: 'App icons',
  render: () => (
    <Page title="App icons" intro="Every generated file at its real size, on a light and on a dark background.">
      {(['light', 'dark'] as const).map((scheme) => (
        <ScrollArea key={scheme} aria-label={`On ${scheme}`} className="rounded-xl">
          {/* favicon.svg turns white in a dark browser. An image follows the scheme of the place it is in. */}
          <ul
            className={`flex min-w-140 list-none flex-wrap items-end gap-6 p-6 ${scheme === 'dark' ? 'scheme-dark bg-night text-white' : 'scheme-light bg-white text-ink'}`}
          >
            {files.map(({ name, url }) => (
              <li key={name} className="flex flex-col items-center gap-2 text-caption">
                <span className="relative">
                  {/* An SVG has no size of its own. A browser tab shows it at 16px, or 32 on a sharp screen. */}
                  <img src={url} alt="" className={name.endsWith('.svg') ? 'size-8' : 'max-w-none'} />
                  {name.includes('maskable') && (
                    <span data-testid="safe-circle" className="absolute inset-[10%] rounded-full border-2 border-dashed border-info" />
                  )}
                </span>
                {name}
              </li>
            ))}
          </ul>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      ))}
    </Page>
  ),
  play: async ({ canvas, canvasElement }) => {
    const images = [...canvasElement.querySelectorAll('img')]
    await expect(images).toHaveLength(files.length * 2)
    await Promise.all(images.map((image) => image.decode()))
    for (const image of images) {
      await expect(image.getBoundingClientRect().width).toBe(image.className === 'size-8' ? 32 : image.naturalWidth)
      const size = /-(\d+)\.png$/.exec(image.closest('li')?.textContent ?? '')?.[1]
      if (size) await expect(image.naturalWidth).toBe(Number(size))
    }
    await expect(canvas.getAllByTestId('safe-circle')).toHaveLength(2)
  },
})
