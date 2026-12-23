import { MinervaProviders } from 'minerva-ui-lib/app'
import { createI18n } from 'minerva-ui-lib/i18n'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app.tsx'
import './app.css'

const i18n = createI18n({ languages: ['en'], fallback: 'en' })
const root = document.getElementById('root')
if (!root) throw new Error('index.html has no #root element.')

createRoot(root).render(
  <StrictMode>
    <MinervaProviders i18n={i18n}>
      <App />
    </MinervaProviders>
  </StrictMode>,
)
