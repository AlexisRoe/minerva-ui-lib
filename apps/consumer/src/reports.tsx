import { useQuery } from '@tanstack/react-query'
import { useGround } from 'minerva-ui-lib/app'
import { Logo } from 'minerva-ui-lib/brand'
import { Button } from 'minerva-ui-lib/components/button'
import { toast } from 'minerva-ui-lib/components/toast'
import { InboxIcon } from 'minerva-ui-lib/icons'
import { EmailSummaryCard } from 'minerva-ui-lib/minerva/email-summary-card'
import { FindingBubble } from 'minerva-ui-lib/night/finding-bubble'
import { AlternativeAction, SuggestedAction } from 'minerva-ui-lib/night/suggested-action'
import { resetClientState } from 'minerva-ui-lib/store'
import { type ReactElement, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { useTableSettings } from './state.ts'

/** Invented data, in memory: the app has no API. */
const fetchReports = async (): Promise<string[]> => ['Parcel waiting', 'Password expires']

/** RIGHT-TO-LEFT OVERRIDE turns the end of a file name around. */
const override = '\u202E'

/** A hostile email, as an API would deliver it (spec 8.2). Invented data. */
const email = {
  sender: 'Minerva <b>Support</b>',
  address: 'support@evil.example',
  subject: 'invoice <img src=x onerror=alert(1)>',
  links: ['https://login.example.com@evil.example/reset'],
  attachments: [`invoice${override}fdp.exe`],
}

export function Reports(): ReactElement {
  useGround('night')
  const { t } = useTranslation()
  const navigate = useNavigate()
  const compact = useTableSettings((state) => state.compact)
  const { data } = useQuery({ queryKey: ['reports'], queryFn: fetchReports })

  const [quarantined, setQuarantined] = useState(false)

  function signOut(): void {
    resetClientState()
    toast.add({ title: t('reports.signedOut') })
    void navigate('/')
  }

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 p-6">
      <Logo title="Minerva" className="self-start" />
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
      <EmailSummaryCard {...email} />
      <FindingBubble label="Sender" finding="Nobody here has had an email from this address before." detail={email.address} />
      <div className="flex flex-wrap gap-2.5">
        <SuggestedAction
          onClick={() => setQuarantined(true)}
          alternative={<AlternativeAction onClick={() => setQuarantined(false)}>Mark as safe</AlternativeAction>}
        >
          Quarantine email
        </SuggestedAction>
      </div>
      <p className="flex items-center gap-2">
        <InboxIcon />
        {quarantined ? 'In quarantine.' : 'In the inbox.'}
      </p>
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
