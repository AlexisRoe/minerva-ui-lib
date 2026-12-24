import { useQuery } from '@tanstack/react-query'
import { AppErrorBoundary, MinervaProviders, useGround } from 'minerva-ui-lib/app'
import { Dialog, DialogContent, DialogTitle } from 'minerva-ui-lib/components/dialog'
import { toast, useToastManager } from 'minerva-ui-lib/components/toast'
import { createI18n } from 'minerva-ui-lib/i18n'
import { createQueryClient, QueryProvider } from 'minerva-ui-lib/query'
import { type ReactElement, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render, testI18n } from './render.tsx'

function Broken(): ReactElement {
  throw new Error('secret detail')
}

function Page(): ReactElement {
  const { t } = useTranslation('ui')
  const { data } = useQuery({ queryKey: ['count'], queryFn: async () => '12 reports' })
  const { toasts } = useToastManager()
  return (
    <p>
      {t('skipLink.label')}, {data}, {toasts.length} toasts
    </p>
  )
}

function Greeting(): ReactElement {
  const { t } = useTranslation()
  return <p>{t('hello')}</p>
}

function View({ name, ground }: { name: string; ground: 'paper' | 'night' }): ReactElement {
  useGround(ground)
  return <p>{name}</p>
}

function Views(): ReactElement {
  const [name, setName] = useState('Inspect')
  return (
    <>
      <View key={name} name={name} ground="night" />
      <button type="button" onClick={() => setName('Release')}>
        Next
      </button>
    </>
  )
}

const recovered = { current: false }

function Recovers(): ReactElement {
  return recovered.current ? <p>Loaded</p> : <Broken />
}

afterEach(() => {
  delete document.documentElement.dataset.ground
})

describe('MinervaProviders', () => {
  it('gives the app i18n, queries and toasts', async () => {
    render(
      <MinervaProviders i18n={testI18n()}>
        <QueryProvider client={createQueryClient()}>
          <Page />
        </QueryProvider>
      </MinervaProviders>,
    )
    await expect.element(page.getByText('Skip to main content, 12 reports, 0 toasts')).toBeVisible()
    const id = toast.add({ title: 'Email released' })
    await expect.element(page.getByRole('dialog', { name: 'Email released' })).toBeVisible()
    toast.close(id)
  })

  it('works with every part left out', async () => {
    render(
      <MinervaProviders tooltip={false} toast={false} errorBoundary={false}>
        <p>Only this</p>
      </MinervaProviders>,
    )
    await expect.element(page.getByText('Only this')).toBeVisible()
    expect(document.querySelector('[data-slot="toast-viewport"]')).toBeNull()
  })

  it('names the close button of a dialog in the language of the app', async () => {
    const i18n = createI18n({ languages: ['en', 'de'], fallback: 'en', language: 'de' })
    i18n.addResourceBundle('de', 'ui', { overlay: { close: 'Schließen' } })
    render(
      <MinervaProviders i18n={i18n}>
        <Dialog defaultOpen>
          <DialogContent>
            <DialogTitle>Bericht</DialogTitle>
          </DialogContent>
        </Dialog>
      </MinervaProviders>,
    )
    await expect.element(page.getByRole('button', { name: 'Schließen' })).toBeVisible()
    await i18n.changeLanguage('en')
    await expect.element(page.getByRole('button', { name: 'Close' })).toBeVisible()
  })

  it('waits for a language that is loaded on demand', async () => {
    const { promise, resolve } = Promise.withResolvers<{ app: { hello: string } }>()
    const load = vi.fn(() => promise)
    const i18n = createI18n({ languages: ['en', 'de'], fallback: 'en', language: 'de', resources: { en: { app: { hello: 'Hello' } }, de: load } })
    render(
      <MinervaProviders i18n={i18n}>
        <Greeting />
      </MinervaProviders>,
    )
    await vi.waitFor(() => expect(load).toHaveBeenCalledOnce())
    expect(document.body.textContent).not.toContain('Hello')
    resolve({ app: { hello: 'Hallo' } })
    await expect.element(page.getByText('Hallo')).toBeVisible()
    expect(document.documentElement.lang).toBe('de')
  })

  it('shows the error page when the app throws, and keeps the details off the screen', async () => {
    const onError = vi.fn()
    render(
      <MinervaProviders i18n={testI18n()} onError={onError}>
        <Broken />
      </MinervaProviders>,
    )
    await expect.element(page.getByRole('heading', { level: 1, name: 'This page could not be shown' })).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Reload page' })).toBeVisible()
    expect(document.body.textContent).not.toContain('secret detail')
    expect(onError).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ message: 'secret detail' }), expect.anything())
  })
})

describe('AppErrorBoundary', () => {
  it('shows the error page in English without i18n', async () => {
    render(
      <AppErrorBoundary>
        <Broken />
      </AppErrorBoundary>,
    )
    await expect.element(page.getByRole('heading', { name: 'This page could not be shown' })).toBeVisible()
  })

  it('takes a fallback that can try again', async () => {
    recovered.current = false
    render(
      <AppErrorBoundary
        fallback={(reset) => (
          <button type="button" onClick={reset}>
            Try again
          </button>
        )}
      >
        <Recovers />
      </AppErrorBoundary>,
    )
    const retry = page.getByRole('button', { name: 'Try again' })
    await expect.element(retry).toBeVisible()
    recovered.current = true
    await retry.click()
    await expect.element(page.getByText('Loaded')).toBeVisible()
  })
})

describe('useGround', () => {
  it('sets the ground for a view and restores the one before', async () => {
    document.documentElement.dataset.ground = 'paper'
    const view = render(<View name="Inspect" ground="night" />)
    await expect.element(page.getByText('Inspect')).toBeVisible()
    expect(document.documentElement.dataset.ground).toBe('night')
    view.unmount()
    expect(document.documentElement.dataset.ground).toBe('paper')
  })

  it('leaves no attribute behind where there was none', async () => {
    const view = render(<View name="Inspect" ground="night" />)
    await expect.element(page.getByText('Inspect')).toBeVisible()
    view.unmount()
    expect(document.documentElement.hasAttribute('data-ground')).toBe(false)
  })

  it('stays on Midnight between two Midnight views', async () => {
    document.documentElement.dataset.ground = 'paper'
    const views = render(<Views />)
    await page.getByRole('button', { name: 'Next' }).click()
    await expect.element(page.getByText('Release')).toBeVisible()
    expect(document.documentElement.dataset.ground).toBe('night')
    views.unmount()
    expect(document.documentElement.dataset.ground).toBe('paper')
  })
})
