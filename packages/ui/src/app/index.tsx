import { CSPProvider } from '@base-ui/react/csp-provider'
import type { i18n } from 'i18next'
import type { ReactElement, ReactNode } from 'react'
import { I18nextProvider } from 'react-i18next'

export interface MinervaProvidersProps {
  children?: ReactNode
  /** From `createI18n`. Leave it out only in an app without text, which is rare. */
  i18n?: i18n | undefined
}

/**
 * The providers every Minerva app needs, in order: CSP, then i18n (spec section 7). Base UI may
 * not render `<style>` elements, so the strict policy in spec 8.3 holds. Query, tooltip, toast
 * and the error boundary join in Phase 5.
 */
export function MinervaProviders({ children, i18n }: MinervaProvidersProps): ReactElement {
  return <CSPProvider disableStyleElements>{i18n ? <I18nextProvider i18n={i18n}>{children}</I18nextProvider> : children}</CSPProvider>
}
