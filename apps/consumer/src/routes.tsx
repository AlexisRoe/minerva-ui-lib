import { type AppRouter, createRouter, type PageHandle } from 'minerva-ui-lib/router'
import type { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Quarantine } from './quarantine.tsx'
import { i18n } from './state.ts'

function Start(): ReactElement {
  const { t } = useTranslation()
  return (
    <>
      <nav className="p-6">
        <Link to="/reports">{t('nav.reports')}</Link>
      </nav>
      <Quarantine />
    </>
  )
}

export const createAppRouter = (): AppRouter =>
  createRouter(
    [
      { path: '/', element: <Start />, handle: { title: () => i18n.t('nav.quarantine') } satisfies PageHandle },
      {
        path: '/reports',
        // Loaded when it is first opened, so the check also covers a script that arrives later.
        lazy: async () => ({ Component: (await import('./reports.tsx')).Reports }),
        handle: { title: () => i18n.t('reports.title') } satisfies PageHandle,
      },
    ],
    { appName: 'Minerva consumer test' },
  )
