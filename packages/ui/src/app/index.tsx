import { CSPProvider } from '@base-ui/react/csp-provider'
import { type QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { i18n } from 'i18next'
import { type ErrorInfo, type ReactElement, type ReactNode, Suspense } from 'react'
import { I18nextProvider, useTranslation } from 'react-i18next'
import { Toaster, type ToasterProps } from '../components/toast.tsx'
import { TooltipProvider } from '../components/tooltip.tsx'
import { CloseLabelContext } from '../lib/close-button.tsx'
import { AppErrorBoundary } from './error-boundary.tsx'

export { AppErrorBoundary, type AppErrorBoundaryProps } from './error-boundary.tsx'
export { type Ground, useGround } from './ground.ts'

/** Names the X of Dialog and Drawer, which don't load the i18n library themselves. */
function CloseLabel({ children }: { children: ReactNode }): ReactElement {
  const { t } = useTranslation('ui')
  return <CloseLabelContext value={t('overlay.close')}>{children}</CloseLabelContext>
}

export interface MinervaProvidersProps {
  children?: ReactNode
  /** From `createI18n`. The library's own words need it, so leave it out only below another i18n provider. */
  i18n?: i18n | undefined
  /** From `createQueryClient`. Leave it out in an app without server data. */
  queryClient?: QueryClient | undefined
  /** `false` leaves out the shared tooltip delay. @default true */
  tooltip?: boolean | undefined
  /** `false` leaves out the Toaster. An object sets its options, such as `timeout`. @default true */
  toast?: boolean | Omit<ToasterProps, 'children'> | undefined
  /** `false` leaves out the error boundary, for an app that brings its own. @default true */
  errorBoundary?: boolean | undefined
  /** Receives what a component threw. Send it to the app's error log. */
  onError?: ((error: unknown, info: ErrorInfo) => void) | undefined
}

/**
 * The providers every Minerva app needs (spec section 7): an error boundary around everything, then
 * CSP, i18n, query, tooltip and toast. Base UI may not render `<style>` elements, so the strict
 * policy in spec 8.3 holds. Put it once around the app; every part can be left out.
 */
export function MinervaProviders({
  children,
  i18n,
  queryClient,
  tooltip = true,
  toast = true,
  errorBoundary = true,
  onError,
}: MinervaProvidersProps): ReactElement {
  let tree: ReactNode = children
  if (toast) tree = <Toaster {...(toast === true ? {} : toast)}>{tree}</Toaster>
  if (tooltip) tree = <TooltipProvider>{tree}</TooltipProvider>
  if (queryClient) tree = <QueryClientProvider client={queryClient}>{tree}</QueryClientProvider>
  if (i18n) {
    // Suspense waits for a language that is loaded on demand (createI18n, `resources`).
    tree = (
      <I18nextProvider i18n={i18n}>
        <Suspense fallback={null}>
          <CloseLabel>{tree}</CloseLabel>
        </Suspense>
      </I18nextProvider>
    )
  }
  const providers = <CSPProvider disableStyleElements>{tree}</CSPProvider>
  if (!errorBoundary) return providers
  return (
    <AppErrorBoundary i18n={i18n} onError={onError}>
      {providers}
    </AppErrorBoundary>
  )
}
