import type { i18n as I18n } from 'i18next'
import { CircleAlert } from 'lucide-react'
import { Component, type ErrorInfo, type ReactElement, type ReactNode, use } from 'react'
import { I18nContext } from 'react-i18next'
import { Button } from '../components/button.tsx'
import { uiEn } from '../i18n/ui.en.ts'
import { StatusPage } from '../lib/status-page.tsx'

/** What `AppErrorBoundary` takes. */
export interface AppErrorBoundaryProps {
  /** The part of the app it guards. */
  children?: ReactNode
  /** Receives what was thrown. Send it to the app's error log; it is never shown. */
  onError?: ((error: unknown, info: ErrorInfo) => void) | undefined
  /** Replaces the full error page, for a boundary around one part of a view. `reset` tries again. */
  fallback?: ((reset: () => void) => ReactNode) | undefined
  /** Only needed outside the i18n provider. Without either, the page is in English. */
  i18n?: I18n | undefined
}

/** What the class behind `AppErrorBoundary` needs, with the default page filled in. */
interface BoundaryProps {
  /** The part of the app it guards. */
  children: ReactNode
  /** Receives what was thrown. */
  onError: AppErrorBoundaryProps['onError']
  /** What to show instead. `reset` tries again. */
  fallback: (reset: () => void) => ReactNode
}

class Boundary extends Component<BoundaryProps, { failed: boolean }> {
  override state: { failed: boolean } = { failed: false }

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true }
  }

  override componentDidCatch(error: unknown, info: ErrorInfo): void {
    this.props.onError?.(error, info)
  }

  reset = (): void => this.setState({ failed: false })

  override render(): ReactNode {
    return this.state.failed ? this.props.fallback(this.reset) : this.props.children
  }
}

function ErrorPage({ i18n }: { i18n: I18n | undefined }): ReactElement {
  // Not useTranslation: this page must also work when the providers below it are what failed.
  const text = (key: keyof typeof uiEn.errorPage): string => i18n?.t(`errorPage.${key}`, { ns: 'ui' }) ?? uiEn.errorPage[key]
  return (
    <StatusPage icon={CircleAlert} title={text('title')} description={text('description')}>
      <Button onClick={() => window.location.reload()}>{text('reload')}</Button>
    </StatusPage>
  )
}

/**
 * Catches what a component throws while rendering, and shows a calm page with a way on. Details
 * go to `onError`, never to the screen. `MinervaProviders` includes one, and
 * `createRouter` shows the same page for errors in routes and loaders.
 */
export function AppErrorBoundary({ children, onError, fallback, i18n }: AppErrorBoundaryProps): ReactElement {
  const context = use(I18nContext)
  return (
    <Boundary onError={onError} fallback={fallback ?? (() => <ErrorPage i18n={i18n ?? context?.i18n} />)}>
      {children}
    </Boundary>
  )
}
