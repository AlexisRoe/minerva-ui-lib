import { type ComponentProps, type ReactElement, useId } from 'react'
import { Heading, type HeadingLevel } from '../components/heading.tsx'
import { cn } from '../lib/cn.ts'
import { nameClass } from '../lib/label.ts'
import { type AddressPiece, type AddressSplit, splitAddress } from './split-address.ts'
import { UNTRUSTED_EMAIL_ADDRESS_MAX_LENGTH, UntrustedEmailAddress } from './untrusted-email-address.tsx'
import { UntrustedText } from './untrusted-text.tsx'
import { UNTRUSTED_URL_MAX_LENGTH, UntrustedUrl } from './untrusted-url.tsx'

/*
 * shadcn has no such card. Closed on purpose (spec 6.2): strings, not children. The page never works
 * out the parts and never judges (ADR 0026), so the emphasis is a thicker line and bold text, without
 * a colour that could read as a verdict.
 */

/** One part of an address, with its name. */
export interface CompareCardPart {
  /** What the part is, in your own words, such as "The domain". Shown in capitals, so never text from an email. */
  label: string
  /** The characters of the part, exactly as they stand in the address. Shown as text, whatever it contains. */
  text: string
  /** Marks the part that counts, with a thicker line and bold text. Exactly one part has it. */
  emphasis?: boolean | undefined
}

type Plain = CompareCardPart & { emphasis?: false | undefined }
type Emphasised = CompareCardPart & { emphasis: true }

/** The parts in the order of the address. Exactly one has the emphasis, and it is among the first five. */
export type CompareCardParts =
  | readonly [Emphasised, ...Plain[]]
  | readonly [Plain, Emphasised, ...Plain[]]
  | readonly [Plain, Plain, Emphasised, ...Plain[]]
  | readonly [Plain, Plain, Plain, Emphasised, ...Plain[]]
  | readonly [Plain, Plain, Plain, Plain, Emphasised, ...Plain[]]

/** Every prop of `<section>`, except `children`, `dangerouslySetInnerHTML` and `dir`, and these. */
export type CompareCardProps = Omit<ComponentProps<'section'>, 'title' | 'children' | 'dangerouslySetInnerHTML' | 'dir'> & {
  /** What this address is, in your own words, such as "The real one". */
  title: string
  /** The whole address, exactly as it arrived. */
  value: string
  /**
   * The address cut into named parts, by the author of the text or by the backend. Together they must be
   * the whole address, and exactly one has the emphasis. Otherwise the card shows the address without them.
   */
  parts: CompareCardParts
  /**
   * What the address is: `email` for an email address, `url` for a web address. Say it: a hostile
   * address can look like both.
   * @default 'email'
   */
  kind?: 'email' | 'url' | undefined
  /**
   * The place of the title in the outline of the page. It looks the same at every level.
   * @default 2
   */
  level?: HeadingLevel | undefined
}

/** Data from an API can break every promise of the types, so each one is checked again. */
function check(kind: 'email' | 'url', value: unknown, parts: unknown): AddressSplit {
  if (typeof value !== 'string' || !Array.isArray(parts)) return { problem: 'the value is not a text, or the parts are not a list' }
  const list = parts as (Partial<CompareCardPart> | null | undefined)[]
  if (!list.every((part) => typeof part?.text === 'string' && typeof part.label === 'string' && part.label.trim() !== '')) {
    return { problem: 'a part has no label or no text' }
  }
  if (list.filter((part) => part?.emphasis === true).length !== 1) return { problem: 'not exactly one part has the emphasis' }
  const texts = list.map((part) => part?.text ?? '')
  return splitAddress(kind, value, texts, kind === 'url' ? UNTRUSTED_URL_MAX_LENGTH : UNTRUSTED_EMAIL_ADDRESS_MAX_LENGTH)
}

/** One part: its name, then its text, under a line. */
function Part({
  part,
  pieces,
}: {
  /** The part as it was given, for its name and its emphasis. */
  part: CompareCardPart
  /** Its text, ready to show. */
  pieces: readonly AddressPiece[]
}): ReactElement {
  const { label, emphasis } = part
  return (
    <div
      data-slot="compare-card-part"
      data-emphasis={emphasis || undefined}
      className={cn(
        'flex min-w-0 flex-col gap-1.5 not-last:pr-3 last:grow',
        emphasis ? 'border-t-4 border-foreground pt-1.5' : 'border-t-2 border-border-quiet pt-2',
      )}
    >
      <dt className={cn(nameClass, !emphasis && 'text-muted-foreground')}>{label}</dt>
      <dd className={cn('wrap-anywhere', emphasis && 'font-bold')}>
        <bdi dir="ltr">
          {pieces.map(({ text, maxLength }, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: the pieces never change places
            <UntrustedText key={index} text={text} maxLength={maxLength} />
          ))}
        </bdi>
      </dd>
    </div>
  )
}

/**
 * One address, and below it the same address cut into named parts, for people who learn where to look.
 * It says nothing about safe or dangerous.
 * @renders `<section>`
 */
export function CompareCard(props: CompareCardProps): ReactElement {
  const {
    title,
    value,
    parts,
    kind = 'email',
    level = 2,
    className,
    children: _children,
    dangerouslySetInnerHTML: _html,
    dir: _dir,
    ...rest
  } = props as CompareCardProps & Pick<ComponentProps<'section'>, 'children' | 'dangerouslySetInnerHTML' | 'dir'>
  const id = useId()
  const { pieces, problem } = check(kind, value, parts)
  if (problem !== undefined && process.env.NODE_ENV !== 'production') {
    // Never the address itself: it does not belong in a log.
    console.warn(`CompareCard: the address is shown without its parts, because ${problem} (docs/components/compare-card.md).`)
  }
  return (
    <section
      data-slot="compare-card"
      data-split={pieces !== undefined || undefined}
      aria-labelledby={id}
      className={cn(
        'flex min-w-0 break-inside-avoid flex-col gap-4 rounded-xl bg-card [--behind:var(--card)] p-5 font-body text-card-foreground ring-1 ring-border',
        className,
      )}
      {...rest}
    >
      <Heading level={level} size="lead" id={id}>
        {title}
      </Heading>
      {kind === 'url' ? <UntrustedUrl url={value} copyable={false} className="text-label" /> : <UntrustedEmailAddress address={value} className="text-label" />}
      {pieces && (
        // An address reads from left to right in every language, and so do its parts.
        <dl dir="ltr" className="flex flex-wrap gap-y-4 font-mono text-mono">
          {pieces.map((piece, index) => {
            const part = parts[index]
            // biome-ignore lint/suspicious/noArrayIndexKey: the place in the address is what a part is
            return part && <Part key={index} part={part} pieces={piece} />
          })}
        </dl>
      )}
    </section>
  )
}

/** Every prop of `<div>`. */
export type CompareCardsProps = ComponentProps<'div'>

/**
 * Two or more `CompareCard`s below each other, so that people compare the parts from top to bottom.
 * @renders `<div>`
 */
export function CompareCards({ className, ...props }: CompareCardsProps): ReactElement {
  return <div data-slot="compare-cards" className={cn('flex min-w-0 flex-col gap-4', className)} {...props} />
}
