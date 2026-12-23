/*
 * Building blocks for the Foundations pages. Every page is generated from the token source
 * (spec 10.1): no value on these pages is typed by hand.
 */
import type { CSSProperties, ReactNode } from 'react'
import { expect, within } from 'storybook/test'
import exceptionsFile from '../../../../packages/ui/contrast-exceptions.json' with { type: 'json' }

export { measurePair } from '../../../../packages/ui/src/lib/contrast.ts'
export {
  colors,
  contrastPairs,
  fonts,
  gradients,
  radius,
  semantic,
  shadows,
  spacing,
  surfaces,
  text,
  tracking,
} from '../../../../packages/ui/src/lib/tokens.ts'

/** Pairs allowed below WCAG AA. The list may be empty, so its type is written here. */
export const exceptions: readonly { foreground: string; background: string }[] = exceptionsFile.exceptions

export function Page({ title, intro, children }: { title: string; intro: string; children: ReactNode }): ReactNode {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 p-6 text-foreground">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-h3">{title}</h1>
        <p className="text-body text-foreground">{intro}</p>
      </header>
      {children}
    </main>
  )
}

export function Table({ label, head, children }: { label: string; head: string[]; children: ReactNode }): ReactNode {
  return (
    <div className="overflow-x-auto rounded-xl bg-card shadow-card">
      <table className="w-full border-collapse text-left text-label text-card-foreground" aria-label={label}>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className="border-b border-border p-3 font-ui font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

export function Cell({ children, mono = false }: { children: ReactNode; mono?: boolean }): ReactNode {
  return <td className={`border-b border-border p-3 align-top ${mono ? 'font-mono font-semibold text-caption' : ''}`}>{children}</td>
}

/** A decorative sample. The row beside it names the token. */
export function Swatch({ style, className = '' }: { style?: CSSProperties; className?: string }): ReactNode {
  return <div aria-hidden="true" className={`h-10 w-16 shrink-0 rounded-lg ring-1 ring-border ${className}`} style={style} />
}

/** Play function: the page shows one row per token, so a token without an entry fails the story. */
export function expectRows(label: string, count: number) {
  return async ({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> => {
    const table = within(canvasElement).getByRole('table', { name: label })
    await expect(within(table).getAllByRole('row')).toHaveLength(count + 1)
  }
}
