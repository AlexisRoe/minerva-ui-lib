import { LoaderCircle } from 'lucide-react'
import type { ComponentProps, ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn.ts'

/*
 * Adapted from shadcn's base-nova Spinner (shadcn 4.24.1). Changes from shadcn: the name is hidden
 * text from the `ui` strings inside a status region, not an English label on the icon.
 */

export type SpinnerProps = ComponentProps<'span'>

/** Shows that something is going on. Children replace the hidden text, "Loading". */
export function Spinner({ className, children, ...props }: SpinnerProps): ReactElement {
  const { t } = useTranslation('ui')
  return (
    <span data-slot="spinner" role="status" className={cn('relative inline-flex size-4 shrink-0', className)} {...props}>
      <LoaderCircle aria-hidden="true" className="size-full animate-spin" />
      <span className="sr-only">{children ?? t('spinner.loading')}</span>
    </span>
  )
}
