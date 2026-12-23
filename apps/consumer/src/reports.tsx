import { useQuery } from '@tanstack/react-query'
import { useGround } from 'minerva-ui-lib/app'
import { Button } from 'minerva-ui-lib/components/button'
import { toast } from 'minerva-ui-lib/components/toast'
import { resetClientState } from 'minerva-ui-lib/store'
import type { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { useTableSettings } from './state.ts'

/** Invented data, in memory: the app has no API. */
const fetchReports = async (): Promise<string[]> => ['Parcel waiting', 'Password expires']

export function Reports(): ReactElement {
  useGround('night')
  const { t } = useTranslation()
  const navigate = useNavigate()
  const compact = useTableSettings((state) => state.compact)
  const { data } = useQuery({ queryKey: ['reports'], queryFn: fetchReports })

  function signOut(): void {
    resetClientState()
    toast.add({ title: t('reports.signedOut') })
    void navigate('/')
  }

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 p-6">
      <h1 className="font-display text-h3 font-semibold">{t('reports.title')}</h1>
      {data ? (
        <ul data-compact={compact || undefined} className="flex flex-col gap-4 data-compact:gap-1">
          {data.map((subject) => (
            <li key={subject}>{subject}</li>
          ))}
        </ul>
      ) : (
        <p role="status">{t('reports.loading')}</p>
      )}
      <Button variant="secondary" aria-pressed={compact} onClick={() => useTableSettings.setState({ compact: !compact })}>
        {t('reports.compact')}
      </Button>
      <Button variant="secondary" onClick={signOut}>
        {t('reports.signOut')}
      </Button>
      <Link to="/">{t('nav.quarantine')}</Link>
    </main>
  )
}
