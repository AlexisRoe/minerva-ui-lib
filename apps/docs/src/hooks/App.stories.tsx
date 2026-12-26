import { MinervaProviders } from 'minerva-ui-lib/app'
import { Button } from 'minerva-ui-lib/components/button'
import { ButtonGroup } from 'minerva-ui-lib/components/button-group'
import { Link } from 'minerva-ui-lib/components/link'
import { Text } from 'minerva-ui-lib/components/text'
import { Toggle } from 'minerva-ui-lib/components/toggle'
import { ToggleGroup, ToggleGroupItem } from 'minerva-ui-lib/components/toggle-group'
import { useBuildInfo } from 'minerva-ui-lib/hooks/use-build-info'
import { useInitialLoading } from 'minerva-ui-lib/hooks/use-initial-loading'
import { useLanguage } from 'minerva-ui-lib/hooks/use-language'
import { useSystemGround } from 'minerva-ui-lib/hooks/use-system-ground'
import { useToggle } from 'minerva-ui-lib/hooks/use-toggle'
import { createI18n, type I18n } from 'minerva-ui-lib/i18n'
import { type ReactElement, useState } from 'react'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({ title: 'Hooks/App', parameters: { layout: 'centered', grounds: ['paper', 'night'] } })

function LanguageSwitcher({ i18n }: { i18n: I18n }): ReactElement {
  const { language, options, setLanguage } = useLanguage()
  return (
    <div className="flex w-72 flex-col items-start gap-4">
      <ToggleGroup aria-label="Language" value={[language]} onValueChange={([code]) => code && setLanguage(code)}>
        {options.map(({ code, nativeName }) => (
          <ToggleGroupItem key={code} value={code} lang={code}>
            {nativeName}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Text role="status" lang={language}>
        {i18n.t('thanks')}
      </Text>
    </div>
  )
}

/** A small app of its own with three languages. The choice is gone after a reload. */
export const UseLanguage = meta.story({
  name: 'useLanguage',
  render: function SmallApp() {
    const [i18n] = useState(() =>
      createI18n({
        languages: ['en', 'de', 'es'],
        fallback: 'en',
        language: 'en',
        resources: {
          en: { app: { thanks: 'Thank you for your report.' } },
          de: { app: { thanks: 'Danke für Ihre Meldung.' } },
          es: { app: { thanks: 'Gracias por su aviso.' } },
        },
      }),
    )
    return (
      <MinervaProviders i18n={i18n} toast={false} errorBoundary={false}>
        <LanguageSwitcher i18n={i18n} />
      </MinervaProviders>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const before = document.documentElement.lang
    await expect(canvas.getAllByRole('button').map((button) => button.textContent)).toEqual(['English', 'Deutsch', 'Español'])
    await userEvent.tab()
    await userEvent.keyboard('{ArrowRight}')
    await expect(canvas.getByRole('button', { name: 'Deutsch' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('Danke für Ihre Meldung.'))
    await expect(canvas.getByRole('button', { name: 'Deutsch' })).toHaveAttribute('aria-pressed', 'true')
    await expect(document.documentElement).toHaveAttribute('lang', 'de')
    document.documentElement.lang = before
  },
})

function FollowSystem(): ReactElement {
  const ground = useSystemGround()
  return <Text>Your system asks for the {ground === 'night' ? 'dark' : 'light'} mode, and the page follows. Change it there to see it switch.</Text>
}

/** Switch it on, then change the mode of your computer. Off again, the page looks as before. */
export const UseSystemGround = meta.story({
  name: 'useSystemGround',
  render: function Follow() {
    const [on, toggle] = useToggle()
    return (
      <div className="flex w-72 flex-col items-start gap-4">
        <Toggle variant="outline" pressed={on} onPressedChange={(next) => toggle(next)}>
          Follow the system
        </Toggle>
        {on ? <FollowSystem /> : <Text>The page has the mode from the toolbar.</Text>}
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const page = document.documentElement
    const before = page.dataset.ground ?? ''
    const dark = window.matchMedia('(prefers-color-scheme: dark)').matches
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await canvas.findByText(dark ? /^Your system asks for the dark mode/ : /^Your system asks for the light mode/)
    await expect(page).toHaveAttribute('data-ground', dark ? 'night' : 'paper')
    await userEvent.keyboard('{Enter}')
    await canvas.findByText('The page has the mode from the toolbar.')
    await expect(page).toHaveAttribute('data-ground', before)
  },
})

function Covered({ ready }: { ready: boolean }): ReactElement {
  const { phase, covering } = useInitialLoading({ ready, minimumMs: 600, fadeMs: 300 })
  return (
    <div className="relative">
      <div inert={covering} className="flex flex-col items-start gap-4 p-4">
        <Text>Three reports are waiting.</Text>
        <Button variant="secondary">Open the first</Button>
      </div>
      {phase !== 'gone' && (
        <div
          role="status"
          className={`absolute inset-0 grid place-items-center bg-background transition-opacity duration-300 ${covering ? '' : 'pointer-events-none opacity-0'}`}
        >
          Reading your reports…
        </div>
      )}
    </div>
  )
}

/** The cover stays until the reports are there. It never comes back, so load again to see it once more. */
export const UseInitialLoading = meta.story({
  name: 'useInitialLoading',
  render: function FirstLoading() {
    const [visit, setVisit] = useState(1)
    const [ready, setReady] = useState(false)
    return (
      <div className="flex w-72 flex-col gap-4">
        <ButtonGroup aria-label="The page">
          <Button variant="secondary" onClick={() => setReady(true)}>
            Finish loading
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setReady(false)
              setVisit(visit + 1)
            }}
          >
            Load again
          </Button>
        </ButtonGroup>
        <Covered key={visit} ready={ready} />
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('status')).toHaveTextContent('Reading your reports…')
    await expect(canvas.getByText('Open the first').closest('[inert]')).not.toBeNull()
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(canvas.queryByRole('status')).toBeNull(), { timeout: 3000 })
    await userEvent.tab()
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Open the first' })).toHaveFocus()
  },
})

/** This Storybook records nothing about its build, so every value is unknown. */
export const UseBuildInfo = meta.story({
  name: 'useBuildInfo',
  render: function Footer() {
    const { version, commit, commitUrl, builtAt } = useBuildInfo()
    return (
      <Text className="w-72">
        Version {version}, commit {commitUrl ? <Link href={commitUrl}>{commit}</Link> : commit}, built {builtAt}
      </Text>
    )
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText(/^Version/)).toHaveTextContent('Version unknown, commit unknown, built unknown')
  },
})
