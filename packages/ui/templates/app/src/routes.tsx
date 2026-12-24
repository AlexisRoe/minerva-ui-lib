import { type AppRouter, createRouter, type PageHandle } from 'minerva-ui-lib/router'
import { Start } from './start.tsx'
import { i18n } from './state.ts'

export const createAppRouter = (): AppRouter =>
  createRouter([{ path: '/', element: <Start />, handle: { title: () => i18n.t('start.title') } satisfies PageHandle }], { appName: 'Minerva' })
