import { createI18n } from 'minerva-ui-lib/i18n'
import { createQueryClient } from 'minerva-ui-lib/query'
import { createAppStore } from 'minerva-ui-lib/store'

/** Every factory of the app foundation (spec section 7). */
export const i18n = createI18n({
  languages: ['en', 'de'],
  fallback: 'en',
  resources: {
    en: {
      app: {
        nav: { quarantine: 'Quarantine', reports: 'Reports' },
        reports: { title: 'Reports', loading: 'Loading reports', compact: 'Compact rows', signOut: 'Sign out', signedOut: 'You are signed out.' },
      },
    },
    de: () => import('./locales.de.ts'),
  },
})

export const queryClient = createQueryClient()

export interface TableSettings {
  compact: boolean
  /** Stays in memory: only `compact` is stored. */
  opened: string[]
}

export const useTableSettings = createAppStore<TableSettings>('table-settings', () => ({ compact: false, opened: [] }), { persist: { keys: ['compact'] } })
