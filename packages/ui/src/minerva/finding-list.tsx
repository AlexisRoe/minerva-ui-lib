import type { ComponentProps, MouseEvent, ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { Badge, type BadgeVariant } from '../components/badge.tsx'
import { Text } from '../components/text.tsx'
import { cn } from '../lib/cn.ts'
import { UntrustedText } from '../security/untrusted-text.tsx'
import { FindingMarker, type FindingState } from './finding-marker.tsx'

/*
 * shadcn has no such component. Findings come from the backend, which judges (ADR 0026), and quote a
 * reported email: summary and place go through UntrustedText, and there is no slot for markup.
 */

/** One thing the backend found. */
export interface Finding {
  /** Its number, which tells the findings apart and stands in its `FindingMarker` too. Keep it when you filter. */
  number: number
  /** What the backend says about it: `suspicious`, `warning`, or `passed` for a check without a finding. */
  state: FindingState
  /** What was found, in one sentence. May quote the email. */
  summary: string
  /** Where it was found, in a word or two: "Headers", "Links". Left out if it has no place in the email. */
  place?: string | undefined
}

/* A passed check has no colour: it does not make an email safe. */
const variants: Record<FindingState, BadgeVariant> = { suspicious: 'suspicious', warning: 'warning', passed: 'outline' }

/** Every prop of `<div>`, except `children`, and these. A name is required. */
export type FindingListProps = Omit<ComponentProps<'div'>, 'children' | 'dangerouslySetInnerHTML' | 'onSelect' | 'aria-label' | 'aria-labelledby'> & {
  /** The findings, in the order to show them. */
  findings: readonly Finding[]
  /** The number of the finding that is open. */
  selected?: number | undefined
  /** Called with the number of the finding someone pressed. Your app decides what opens. `event.currentTarget` is the button, to give the focus back to. */
  onSelect: (number: number, event: MouseEvent<HTMLButtonElement>) => void
  /** What to say when there is no finding, such as "Nothing matches this filter." Never "safe". */
  empty: string
} & (
    | {
        /** What screen readers call the list: "Findings". Required, unless `aria-labelledby` is set. */
        'aria-label': string
        'aria-labelledby'?: undefined
      }
    | {
        /** The `id` of the heading above the list. Required, unless `aria-label` is set. */
        'aria-labelledby': string
        'aria-label'?: undefined
      }
  )

/**
 * The findings about one email in order, each with its number, its state in words and its place.
 * @renders `<div>` with an `<ol>` of buttons
 */
export function FindingList({
  findings,
  selected,
  onSelect,
  empty,
  className,
  'aria-label': label,
  'aria-labelledby': labelledBy,
  ...rest
}: FindingListProps): ReactElement {
  const { children: _children, dangerouslySetInnerHTML: _html, ...props } = rest as ComponentProps<'div'>
  const { t } = useTranslation('ui')
  return (
    <div data-slot="finding-list" className={cn('w-full min-w-0', className)} {...props}>
      {findings.length === 0 ? (
        <Text>{empty}</Text>
      ) : (
        <ol aria-label={label} aria-labelledby={labelledBy} className="flex list-none flex-col bg-card text-card-foreground ring-1 ring-border">
          {findings.map(({ number, state, summary, place }) => (
            <li key={number} value={number} className="break-inside-avoid border-border not-first:border-t">
              <button
                type="button"
                data-slot="finding-list-entry"
                aria-current={number === selected ? 'true' : undefined}
                onClick={(event) => onSelect(number, event)}
                className={cn(
                  'relative flex min-h-11 w-full cursor-pointer items-start gap-3 py-3 pe-4 ps-5 text-start font-body text-body transition-colors duration-120 hover:bg-accent',
                  'focus-visible:z-10 in-data-[ground=dark]:focus-visible:shadow-focus-ring-night',
                  // The fill alone would look like hover.
                  number === selected &&
                    "bg-accent font-bold before:absolute before:inset-y-0 before:start-0 before:w-2 before:bg-foreground before:content-['']",
                )}
              >
                <FindingMarker number={number} state={state} />
                <span className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
                  <span>
                    <span className="sr-only">{t('findingList.number', { number })} </span>
                    <UntrustedText text={summary} className="wrap-anywhere" />
                  </span>{' '}
                  <span className="flex max-w-full flex-wrap items-center gap-x-3 gap-y-1 text-label font-normal">
                    <Badge variant={variants[state]}>{t(`findingList.states.${state}`)}</Badge>{' '}
                    {place !== undefined && <UntrustedText text={place} className="min-w-0 wrap-anywhere" />}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
