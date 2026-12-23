import { MinervaProviders } from 'minerva-ui-lib/app'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { createAppRouter } from './routes.tsx'
import { i18n, queryClient } from './state.ts'
import './app.css'

const root = document.getElementById('root')
if (!root) throw new Error('index.html has no #root element.')

createRoot(root).render(
  <StrictMode>
    <MinervaProviders i18n={i18n} queryClient={queryClient}>
      <RouterProvider router={createAppRouter()} />
    </MinervaProviders>
  </StrictMode>,
)
