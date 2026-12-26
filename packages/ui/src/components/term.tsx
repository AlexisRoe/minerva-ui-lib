import type { ReactElement, ReactNode } from 'react'
import { withClassName } from '../lib/cn.ts'
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger, type PopoverTriggerProps } from './popover.tsx'

/*
 * shadcn has no such part. It is its Popover, opened by a word in a sentence. The dotted line is
 * what browsers draw below an `<abbr title>`, which touch and keyboard users cannot open.
 */

/** Every prop of `<button>`, except `render`, and these. */
export type TermProps = Omit<PopoverTriggerProps, 'children' | 'render'> & {
  /**
   * The word as it stands in the sentence, one to three words long. It is also the title of the
   * explanation. Never text from an email.
   */
  word: string
  /** Explains the word in one or two plain sentences. Text only, or words in `<strong>`: it stands in a `<p>`. */
  children: ReactNode
  /** Changes how the word looks, not the explanation. */
  className?: PopoverTriggerProps['className']
}

/**
 * A word in a sentence that some readers may not know. Pressing it explains the word beside it, and
 * the page stays as it is.
 * @renders `<button>`
 */
export function Term({ word, children, className, ...props }: TermProps): ReactElement {
  return (
    <Popover>
      <PopoverTrigger
        data-slot="term"
        className={withClassName(
          // As high as its line, so the sentence keeps its lines. On paper there is nothing to press.
          'max-w-full cursor-pointer text-start wrap-anywhere text-foreground underline decoration-dotted decoration-2 underline-offset-4 hover:bg-accent data-popup-open:bg-accent print:no-underline',
          className,
        )}
        {...props}
      >
        {word}
      </PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>{word}</PopoverTitle>
          <PopoverDescription>{children}</PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  )
}
