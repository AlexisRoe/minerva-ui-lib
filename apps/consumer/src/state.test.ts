import { resetClientState } from 'minerva-ui-lib/store'
import { expect, it } from 'vitest'
import { i18n, queryClient, useTableSettings } from './state.ts'

it('clears the cache and the store at sign-out', () => {
  queryClient.setQueryData(['reports'], ['Parcel waiting'])
  useTableSettings.setState({ compact: true, opened: ['1'] })
  resetClientState()
  expect(queryClient.getQueryData(['reports'])).toBeUndefined()
  expect(useTableSettings.getState()).toEqual({ compact: false, opened: [] })
})

it('loads German when it is chosen', async () => {
  await i18n.changeLanguage('de')
  expect(i18n.t('reports.title')).toBe('Meldungen')
  await i18n.changeLanguage('en')
})
