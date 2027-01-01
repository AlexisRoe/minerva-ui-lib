import type { ComponentProps, MouseEventHandler, ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn.ts'
import { spokenText } from '../security/spoken-text.ts'

/*
 * shadcn has no such component. The number ties a finding to its place, and the same number stands in
 * FindingList. The state comes from the app (ADR 0026), and a passed check has no colour: it does not
 * make an email safe.
 *
 * The summary may quote an email, so it reaches the name only as `spokenText`.
 */

/** What the backend found: a sign of an attack, something to look at, or a check without a finding. */
export type FindingState = 'suspicious' | 'warning' | 'passed'

const states: Record<FindingState, string> = {
  suspicious: 'bg-suspicious text-suspicious-foreground',
  warning: 'bg-warning text-warning-foreground',
  passed: 'text-foreground',
}

/* One step towards the ink, as for the destructive button. Transparency would cost contrast. */
const hover: Record<FindingState, string> = {
  suspicious: 'hover:bg-[color-mix(in_oklab,var(--suspicious),var(--foreground)_10%)]',
  warning: 'hover:bg-[color-mix(in_oklab,var(--warning),var(--foreground)_10%)]',
  passed: 'hover:bg-accent',
}

const square =
  'inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-sm px-1 font-body text-caption leading-none font-bold tabular-nums ring-1 ring-border ring-inset select-none'

interface Shared {
  /** The number your app gave the finding. The same one stands in the list. */
  number: number
  /** What the backend says about it. Never worked out in the browser. */
  state: FindingState
}

type Without = 'children' | 'dangerouslySetInnerHTML' | 'onClick' | 'aria-label' | 'aria-labelledby' | 'aria-hidden'

/** Every prop of `<button>`, or of `<span>` without `onClick`, except `children` and the name, and these. */
export type FindingMarkerProps = Shared &
  (
    | ({
        /** Opens the finding, and makes the marker a button. Left out, the marker is decoration: say the same in words beside it. */
        onClick: MouseEventHandler<HTMLButtonElement>
        /** What was found, in one sentence: the name of the button. Required with `onClick`. May quote the email. */
        summary: string
      } & Omit<ComponentProps<'button'>, Without | 'type'>)
    | ({ onClick?: undefined; summary?: string | undefined } & Omit<ComponentProps<'span'>, Without>)
  )

/**
 * The number of a finding, beside the thing it is about.
 * @renders `<button>`, or `<span>` without `onClick`
 */
export function FindingMarker({ number, state, summary, onClick, className, ...rest }: FindingMarkerProps): ReactElement {
  const { t } = useTranslation('ui')
  if (!onClick) {
    return (
      <span
        data-slot="finding-marker"
        data-state={state}
        className={cn(square, states[state], className)}
        {...(rest as ComponentProps<'span'>)}
        aria-hidden="true"
      >
        {number}
      </span>
    )
  }
  return (
    <button
      data-slot="finding-marker"
      data-state={state}
      className={cn(
        square,
        states[state],
        hover[state],
        'relative cursor-pointer transition-colors duration-120 in-data-[ground=dark]:focus-visible:shadow-focus-ring-night',
        // 44px to touch. It lies over the text around it and moves nothing.
        "pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5 pointer-coarse:after:content-['']",
        className,
      )}
      {...(rest as ComponentProps<'button'>)}
      type="button"
      onClick={onClick}
      aria-label={t('findingMarker.name', { number, summary: spokenText(summary ?? '', t) })}
    >
      {number}
    </button>
  )
}
