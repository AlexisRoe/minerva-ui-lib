import { MinervaProviders } from 'minerva-ui-lib/app'
import { QueryProvider } from 'minerva-ui-lib/query'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { createAppRouter } from './routes.tsx'
import { i18n, queryClient } from './state.ts'
import './app.css'

it('opens the reports, and signs out', async () => {
  // The bytes of the attachment. The real requests are in scripts/check-consumer.ts.
  vi.spyOn(globalThis, 'fetch').mockImplementation(async () => new Response(null, { status: 404 }))
  window.history.replaceState(null, '', '/')
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  root.render(
    <MinervaProviders i18n={i18n}>
      <QueryProvider client={queryClient}>
        <RouterProvider router={createAppRouter()} />
      </QueryProvider>
    </MinervaProviders>,
  )
  await page.getByRole('link', { name: 'Reports' }).click()
  await expect.element(page.getByRole('heading', { name: 'Reports' })).toHaveFocus()
  await expect.element(page.getByText('Parcel waiting')).toBeVisible()
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect.element(page.getByRole('dialog', { name: 'You are signed out.' })).toBeVisible()
  expect(queryClient.getQueryCache().getAll()).toEqual([])
  root.unmount()
})
