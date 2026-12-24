import { MinervaProviders } from 'minerva-ui-lib/app'
import { QueryProvider } from 'minerva-ui-lib/query'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { createAppRouter } from './routes.tsx'
import { i18n, queryClient } from './state.ts'
import './app.css'

it('thanks the person who reports an email', async () => {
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
  await page.getByRole('button', { name: 'Report email' }).click()
  await expect.element(page.getByRole('status')).toHaveTextContent('Thanks for reporting this. The IT team will look at it.')
  root.unmount()
})
