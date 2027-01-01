import { CSPProvider } from '@base-ui/react/csp-provider'
import { DirectionProvider } from '@base-ui/react/direction-provider'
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
function CloseLabel({
  children,
}: {
  /** The app. */
  children: ReactNode
}): ReactElement {
  const { t } = useTranslation('ui')
  return <CloseLabelContext value={t('overlay.close')}>{children}</CloseLabelContext>
}

/** Arrow keys, sliders and popups follow the direction of the language, also when it changes. */
function LanguageDirection({
  children,
}: {
  /** The app. */
  children: ReactNode
}): ReactElement {
  const { i18n } = useTranslation('ui')
  return <DirectionProvider direction={i18n.dir()}>{children}</DirectionProvider>
}

/** What `MinervaProviders` sets up. Every part can be left out. */
export interface MinervaProvidersProps {
  /** The app. */
  children?: ReactNode
  /** From `createI18n`. The library's own words need it, so leave it out only below another i18n provider. */
  i18n?: i18n | undefined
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
 * Everything a Minerva app needs around it: a page for errors, texts and their direction, tooltips and toasts, all
 * working under the strict Content-Security-Policy. Put it once around the app. For data from the
 * server, put `QueryProvider` from `minerva-ui-lib/query` inside it.
 */
export function MinervaProviders({ children, i18n, tooltip = true, toast = true, errorBoundary = true, onError }: MinervaProvidersProps): ReactElement {
  let tree: ReactNode = children
  if (toast) tree = <Toaster {...(toast === true ? {} : toast)}>{tree}</Toaster>
  if (tooltip) tree = <TooltipProvider>{tree}</TooltipProvider>
  if (i18n) {
    // Suspense waits for a language that is loaded on demand (createI18n, `resources`).
    tree = (
      <I18nextProvider i18n={i18n}>
        <Suspense fallback={null}>
          <LanguageDirection>
            <CloseLabel>{tree}</CloseLabel>
          </LanguageDirection>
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
