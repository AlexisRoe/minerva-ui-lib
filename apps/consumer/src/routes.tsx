import { Button } from 'minerva-ui-lib/components/button'
import { useBuildInfo } from 'minerva-ui-lib/hooks/use-build-info'
import { useInitialLoading } from 'minerva-ui-lib/hooks/use-initial-loading'
import { useLanguage } from 'minerva-ui-lib/hooks/use-language'
import { useSystemGround } from 'minerva-ui-lib/hooks/use-system-ground'
import { type AppRouter, createRouter, type PageHandle } from 'minerva-ui-lib/router'
import type { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Quarantine } from './quarantine.tsx'
import { i18n } from './state.ts'

function Start(): ReactElement {
  const { t } = useTranslation()
  const { language, options, setLanguage } = useLanguage()
  const { version, commit, commitUrl, builtAt } = useBuildInfo()
  const { covering } = useInitialLoading({ ready: true })
  useSystemGround()
  return (
    <>
      <nav className="flex flex-wrap gap-2.5 p-6">
        <Link to="/reports">{t('nav.reports')}</Link>
        {options.map(({ code, nativeName }) => (
          <Button key={code} variant="secondary" lang={code} aria-pressed={code === language} onClick={() => setLanguage(code)}>
            {nativeName}
          </Button>
        ))}
      </nav>
      <div inert={covering}>
        <Quarantine />
      </div>
      <footer data-build={JSON.stringify({ version, commit, commitUrl, builtAt })} className="p-6">
        Version {version}, commit {commit}, built {builtAt}
      </footer>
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
