import { CircleAlert } from 'lucide-react'
import { type ComponentProps, type DragEvent, type ReactElement, type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn.ts'
import { DropZoneOffContext, fitsAccept } from '../lib/drop-zone.ts'
import { commaOf, localeOf } from '../lib/locale.ts'
import { UntrustedText } from '../security/untrusted-text.tsx'
import { Heading, type HeadingLevel } from './heading.tsx'

/*
 * shadcn has no drop zone. This one never keeps a file: it puts the dropped ones into the file input
 * inside it, as if they had been picked there, so the form, the field and `onChange` work as ever.
 * Without a file input it only keeps the browser from opening the file, and looks at nothing but the
 * kind of drag. That is for desktop apps, whose interface must not touch the file.
 */

/** Refused names shown one by one. A behaviour default, not a design value. */
const NAMES_SHOWN = 3
/** Characters of a refused name. A behaviour default, not a design value. */
const NAME_LENGTH = 100

interface Refusal {
  /** Another one each time, so that screen readers say the same words again. */
  id: number
  reason: 'type' | 'several' | 'folder' | 'nothing'
  names: readonly string[]
}

const fileInputOf = (area: HTMLElement): HTMLInputElement | null => area.querySelector<HTMLInputElement>('input[type=file]')
/** Names of files and their content stay out of reach until the drop. This is all a page learns before. */
const carriesFiles = (event: DragEvent): boolean => event.dataTransfer.types.includes('Files')

/** Which of the dropped files go into the input, and why the others don't. Reads names and types only. */
function sortOut({ items, files }: DataTransfer, { accept, multiple }: HTMLInputElement): { taken: File[]; refusal?: Omit<Refusal, 'id'> } {
  const dropped = [...files]
  // A folder looks like a file without a type, and reading it fails later.
  if ([...items].some((item) => item.webkitGetAsEntry?.()?.isDirectory)) return { taken: [], refusal: { reason: 'folder', names: [] } }
  // Some programs promise a file, and the browser gets none.
  if (dropped.length === 0) return { taken: [], refusal: { reason: 'nothing', names: [] } }
  if (dropped.length > 1 && !multiple) return { taken: [], refusal: { reason: 'several', names: [] } }
  const taken = dropped.filter((file) => fitsAccept(file, accept))
  if (taken.length === dropped.length) return { taken }
  return { taken, refusal: { reason: 'type', names: dropped.filter((file) => !taken.includes(file)).map((file) => file.name) } }
}

/** Does what the browser does after somebody picked files. */
function pick(input: HTMLInputElement, files: readonly File[]): void {
  const transfer = new DataTransfer()
  for (const file of files) transfer.items.add(file)
  input.files = transfer.files
  for (const type of ['input', 'change']) input.dispatchEvent(new Event(type, { bubbles: true }))
}

/** Every prop of `<div>`, and these. */
export type DropZoneProps = Omit<ComponentProps<'div'>, 'title'> & {
  /** What to do here, such as "Drop an email here". It also names the group for screen readers. */
  title: string
  /**
   * The place of the title in the outline of the page. It looks the same at every level.
   * @default 2
   */
  level?: HeadingLevel | undefined
  /** Which files fit, and what happens to them. Also the place for the reason while it is switched off. */
  hint?: ReactNode
  /**
   * The app works on a file. Drops are ignored, and a `FileInput` inside is off. Switch off your own button yourself.
   * @default false
   */
  busy?: boolean | undefined
  /**
   * Nobody can choose a file now. Works like `busy`. Write the reason in `hint`.
   * @default false
   */
  disabled?: boolean | undefined
  /** One way to choose a file: a `FileInput` with its `Field`, or a `Button` that opens the window of your desktop app. */
  children: ReactNode
}

/**
 * An area to drop files on. With a `FileInput` inside, dropped files land there. With a button
 * inside, a drop is only stopped, and no file is read.
 * @renders `<div role="group">`
 */
export function DropZone({
  title,
  level = 2,
  hint,
  busy = false,
  disabled = false,
  className,
  children,
  onDragEnter,
  onDragOver,
  onDragLeave,
  onDrop,
  onChange,
  ...props
}: DropZoneProps): ReactElement {
  const { t, i18n } = useTranslation('ui')
  const id = useId()
  const off = busy || disabled
  /** The area itself while files are over it. */
  const [over, setOver] = useState<HTMLElement | null>(null)
  const [refusal, setRefusal] = useState<Refusal>()
  const refusals = useRef(0)
  /** The part the drag entered last. Entering one comes before leaving the other, so only leaving this one leaves the area. */
  const last = useRef<EventTarget | null>(null)

  // Not every drag ends with an event on the area, for example if the part below it disappears.
  useEffect(() => {
    if (!over) return undefined
    const end = (event: Event): void => {
      if (event.type !== 'dragenter' || !over.contains(event.target as Node)) setOver(null)
    }
    const types = ['dragenter', 'dragend', 'drop']
    for (const type of types) window.addEventListener(type, end, true)
    return () => {
      for (const type of types) window.removeEventListener(type, end, true)
    }
  }, [over])

  // A form that starts again has nothing to complain about.
  useEffect(() => {
    if (!refusal) return undefined
    const clear = (): void => setRefusal(undefined)
    document.addEventListener('reset', clear)
    return () => document.removeEventListener('reset', clear)
  }, [refusal])

  /** Takes the drag away from the browser, which would open the file. Says whether a drop is welcome. */
  const hold = (event: DragEvent<HTMLDivElement>): boolean => {
    event.preventDefault()
    return !off && !fileInputOf(event.currentTarget)?.matches(':disabled')
  }
  const move = (event: DragEvent<HTMLDivElement>): void => {
    if (!carriesFiles(event)) return
    const welcome = hold(event)
    event.dataTransfer.dropEffect = welcome ? 'copy' : 'none'
    last.current = event.target
    setOver(welcome ? event.currentTarget : null)
  }
  const drop = (event: DragEvent<HTMLDivElement>): void => {
    if (!carriesFiles(event)) return
    const welcome = hold(event)
    setOver(null)
    const input = fileInputOf(event.currentTarget)
    if (!welcome || !input) return
    const { taken, refusal: refused } = sortOut(event.dataTransfer, input)
    if (taken.length > 0) pick(input, taken)
    refusals.current += 1
    setRefusal(refused && { ...refused, id: refusals.current })
  }

  return (
    // biome-ignore lint/a11y/noNoninteractiveElementInteractions: it only notices a drag and a picked file. What people press is inside.
    // biome-ignore lint/a11y/useSemanticElements: a fieldset takes its name from a legend, and the name is a heading here.
    <div
      role="group"
      aria-labelledby={`${id}title`}
      aria-describedby={hint ? `${id}hint` : undefined}
      aria-busy={busy || undefined}
      aria-disabled={disabled || undefined}
      {...props}
      data-slot="drop-zone"
      data-over={(over !== null && !off) || undefined}
      data-disabled={disabled || undefined}
      onDragEnter={(event) => {
        onDragEnter?.(event)
        move(event)
      }}
      onDragOver={(event) => {
        onDragOver?.(event)
        move(event)
      }}
      onDragLeave={(event) => {
        onDragLeave?.(event)
        if (event.target === last.current) setOver(null)
      }}
      onDrop={(event) => {
        onDrop?.(event)
        drop(event)
      }}
      onChange={(event) => {
        onChange?.(event)
        if (event.target === fileInputOf(event.currentTarget)) setRefusal(undefined)
      }}
      className={cn(
        'group/drop-zone w-full min-w-0 rounded-xl border-2 border-dashed border-border p-6 text-foreground transition-colors duration-120',
        'data-over:border-solid data-over:bg-accent forced-colors:data-over:border-[Highlight]',
        // Firefox gives no events of a drag over a switched-off control, and would open the file. So the area gets them.
        '[&_:disabled]:pointer-events-none',
        className,
      )}
    >
      <div className="flex flex-col items-start gap-4 *:data-[slot=field]:w-full">
        <div className="flex max-w-full flex-col gap-1">
          <Heading level={level} size="lead" id={`${id}title`} className="group-data-disabled/drop-zone:text-muted-foreground">
            {title}
          </Heading>
          {hint ? (
            <p id={`${id}hint`} className="font-body text-label font-normal wrap-break-word text-muted-foreground group-data-over/drop-zone:text-foreground">
              {hint}
            </p>
          ) : null}
        </div>
        <DropZoneOffContext value={off}>{children}</DropZoneOffContext>
      </div>
      <div role="status">
        {refusal ? (
          <p key={refusal.id} data-slot="drop-zone-refusal" className="mt-4 flex items-start gap-2 font-body text-label font-normal text-destructive">
            <CircleAlert aria-hidden="true" focusable="false" strokeWidth={2} absoluteStrokeWidth className="mt-0.5 size-4 shrink-0" />
            <span className="min-w-0">
              {t(`dropZone.${refusal.reason}`)}
              {refusal.names.slice(0, NAMES_SHOWN).map((name, place) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: two files can have the same name, and the list never changes.
                <span key={place}>
                  {place > 0 ? commaOf(localeOf(i18n.language)) : ' '}
                  <UntrustedText text={name} maxLength={NAME_LENGTH} />
                </span>
              ))}
              {refusal.names.length > NAMES_SHOWN ? ` ${t('dropZone.more', { count: refusal.names.length - NAMES_SHOWN })}` : null}
            </span>
          </p>
        ) : null}
      </div>
    </div>
  )
}
