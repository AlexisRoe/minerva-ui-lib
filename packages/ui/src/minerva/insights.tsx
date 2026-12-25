import type { ComponentProps, ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { Sparkline } from '../components/chart.tsx'
import { Skeleton } from '../components/skeleton.tsx'
import { finite } from '../lib/chart.ts'
import { cn } from '../lib/cn.ts'
import { StatCard, StatCardContent, StatCardDescription, StatCardHeader, type StatCardProps, StatCardTitle, StatCardValue } from './stat-card.tsx'

/*
 * The cards follow the width they get and not the window, because a page beside an open sidebar is
 * narrower than one on a page of the same window. A container cannot ask for its own width, so the
 * grid is an element of its own.
 *
 * Under each other, all rows have the height of the highest card. Side by side, the upper and the
 * lower part of the cards share their rows (subgrid): a name on two lines then moves every figure
 * down, not only its own.
 */

/** Every prop of `<div>`. */
export type InsightsProps = ComponentProps<'div'>

/**
 * Lays out one to four `Insight`s, equally high. Where there is little room, such as on a phone, they stand under each other.
 * @renders `<div>`
 */
export function Insights({ className, children, ...props }: InsightsProps): ReactElement {
  return (
    <div data-slot="insights" className={cn('@container/insights w-full', className)} {...props}>
      <div
        className={cn(
          'grid auto-rows-fr gap-4',
          '@3xl/insights:auto-rows-auto @3xl/insights:grid-cols-2 @3xl/insights:has-[>:nth-child(3):last-child]:grid-cols-3 @5xl/insights:has-[>:nth-child(4):last-child]:grid-cols-4',
          'print:auto-rows-auto print:grid-cols-2 print:has-[>:nth-child(3):last-child]:grid-cols-3',
        )}
      >
        {children}
      </div>
    </div>
  )
}

/** Every prop of `StatCard` except `children`, and these. */
export type InsightProps = Omit<StatCardProps, 'title' | 'children'> & {
  /** What is counted, in a few words. It is set in capitals, so never put text from an email in it. */
  title: string
  /** What the figure covers: the teams, the period. */
  description: string
  /**
   * The level of the title in the outline of the page.
   * @default 2
   */
  level?: 2 | 3 | 4 | undefined
} & (
    | {
        /** The figure, formatted by the app for its language. It can be left out while `loading` is `true`. */
        value: string
        /** Shows a `Skeleton` in place of the figure and the line. The title and the description stay. */
        loading?: boolean | undefined
      }
    | {
        value?: string | undefined
        loading: true
      }
  ) &
  (
    | {
        /**
         * The figures of the line, from the oldest to the newest. `null` is a gap. The scale starts at zero. Without any
         * figure there is no line.
         */
        trend: readonly (number | null)[]
        /** The line in words, such as "Rising since March". Screen readers read it after the figure. Required with `trend`. */
        trendLabel: string
      }
    | {
        trend?: undefined
        trendLabel?: string | undefined
      }
  )

/**
 * One figure with its name, what it covers, and a small line that shows how it changed. Belongs inside `Insights`.
 * @renders `<div>` with a heading
 */
export function Insight({ title, description, level = 2, value, loading = false, trend, trendLabel, className, ...props }: InsightProps): ReactElement {
  const { t } = useTranslation('ui')
  const Title = `h${level}` as const
  // Words about a line that nobody can see would only be heard, so both need a figure.
  const drawn = trend?.some((figure) => finite(figure) !== null) ? trend : undefined
  return (
    <StatCard
      aria-busy={loading || undefined}
      className={cn(
        'hyphens-auto wrap-anywhere [hyphenate-limit-chars:12_5_4]',
        '@3xl/insights:row-span-2 @3xl/insights:grid @3xl/insights:grid-rows-subgrid @3xl/insights:gap-0',
        'print:row-span-2 print:grid print:grid-rows-subgrid print:gap-0',
        className,
      )}
      {...props}
    >
      <StatCardHeader>
        <StatCardTitle render={(titleProps) => <Title {...titleProps} />}>{title}</StatCardTitle>
        <StatCardDescription>{description}</StatCardDescription>
      </StatCardHeader>
      <StatCardContent orientation="horizontal">
        {loading ? (
          <>
            <span className="sr-only">{t('insights.loading')}</span>
            {/* As high as a line of the figure. */}
            <Skeleton className="h-12 w-24" />
          </>
        ) : (
          <>
            <StatCardValue>{value}</StatCardValue>
            {drawn && (
              <>
                <p className="sr-only">{trendLabel}</p>
                <Sparkline values={drawn} />
              </>
            )}
          </>
        )}
      </StatCardContent>
    </StatCard>
  )
}
