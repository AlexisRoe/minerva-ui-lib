import { AppErrorBoundary } from 'minerva-ui-lib/app'
import { createRouter } from 'minerva-ui-lib/router'
import { useState } from 'react'
import { RouterProvider } from 'react-router/dom'
import { expect, mocked, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Patterns/Error pages',
  parameters: { grounds: ['paper', 'night'] },
})

function Broken(): never {
  throw new Error('Details for the log, not for the screen')
}

const errorPage = {
  render: () => (
    <AppErrorBoundary>
      <Broken />
    </AppErrorBoundary>
  ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement)
    await expect(await canvas.findByRole('heading', { level: 1, name: 'This page could not be shown' })).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Reload page' })).toBeVisible()
    await expect(canvas.queryByText(/Details for the log/)).toBeNull()
    // React logs an error that a boundary caught. That is expected here.
    mocked(console.error).mockClear()
  },
}

/** What people see when a component throws. The details go to `onError`. */
export const ErrorOnPaper = meta.story({ name: 'Error on Paper', ...errorPage, globals: { ground: 'paper' } })
export const ErrorOnMidnight = meta.story({ name: 'Error on Midnight', ...errorPage, globals: { ground: 'night' } })

/** No route matches the address of this frame, so the router shows its own page. */
function NoRoutes() {
  const [router] = useState(() => createRouter([], { appName: 'Minerva' }))
  return <RouterProvider router={router} />
}

const notFoundPage = {
  render: () => <NoRoutes />,
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement)
    await expect(await canvas.findByRole('heading', { level: 1, name: 'This page does not exist' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Go to the start page' })).toHaveAttribute('href', '/')
  },
}

/** What `createRouter` shows for an address without a page. */
export const NotFoundOnPaper = meta.story({ name: 'Not found on Paper', ...notFoundPage, globals: { ground: 'paper' } })
export const NotFoundOnMidnight = meta.story({ name: 'Not found on Midnight', ...notFoundPage, globals: { ground: 'night' } })
export const NotFoundNarrow = meta.story({
  name: 'Not found at 320px',
  ...notFoundPage,
  globals: { ground: 'paper', viewport: { value: 'w320', isRotated: false } },
})
