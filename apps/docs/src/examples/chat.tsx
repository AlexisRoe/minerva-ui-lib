/* A conversation. shadcn has parts for this: Message, Bubble, MessageScroller, InputGroup. */
import { ArrowUp, CircleCheck, Mic } from 'lucide-react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from 'minerva-ui-lib/components/collapsible'
import { IconButton } from 'minerva-ui-lib/components/icon-button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'minerva-ui-lib/components/table'
import { Text } from 'minerva-ui-lib/components/text'
import { Textarea } from 'minerva-ui-lib/components/textarea'
import { ChevronRightIcon } from 'minerva-ui-lib/icons'
import { type FormEvent, type ReactElement, type ReactNode, useState } from 'react'
import { Line } from './parts.tsx'

/** What the person wrote. */
export function Question({ children }: { children: ReactNode }): ReactElement {
  return (
    <div className="ml-auto max-w-4/5 rounded-xl bg-muted px-4 py-3 font-body text-body font-light wrap-anywhere">
      <span className="sr-only">You: </span>
      {children}
    </div>
  )
}

/** What the assistant looked at, closed until somebody asks. */
export function Lookup({ title, children }: { title: string; children: ReactNode }): ReactElement {
  return (
    <Collapsible className="flex flex-col gap-1">
      <CollapsibleTrigger className="group/lookup flex min-h-6 w-fit cursor-pointer items-center gap-2 font-body text-label font-light pointer-coarse:min-h-11">
        <Line icon={CircleCheck} />
        {title}
        <ChevronRightIcon className="transition-[rotate] duration-200 group-data-panel-open/lookup:rotate-90" />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <Text size="label" className="pl-6">
          {children}
        </Text>
      </CollapsibleContent>
    </Collapsible>
  )
}

export function Figures({ label, columns, rows }: { label: string; columns: readonly string[]; rows: readonly (readonly string[])[] }): ReactElement {
  return (
    <Table aria-label={label} className="w-auto">
      <TableHeader>
        <TableRow>
          {columns.map((column) => (
            <TableHead key={column} className="pr-6 pl-0">
              {column}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row[0]}>
            {row.map((cell, index) => (
              <TableCell key={columns[index]} className="pr-6 pl-0">
                {cell}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

/** The first question and answer, whatever is asked after that, and the field to ask in. */
export function Conversation({
  question,
  children,
  context,
  note,
}: {
  question: string
  children: ReactNode
  context?: ReactNode
  note?: string
}): ReactElement {
  const [asked, setAsked] = useState<{ id: number; text: string }[]>([])
  const [text, setText] = useState('')

  function send(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    if (text.trim() === '') return
    setAsked((before) => [...before, { id: before.length, text }])
    setText('')
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div role="log" aria-label="Conversation" className="flex flex-1 flex-col gap-6">
        <Question>{question}</Question>
        <div className="flex min-w-0 flex-col gap-3">{children}</div>
        {asked.map(({ id, text: words }) => (
          <div key={id} className="flex flex-col gap-6">
            <Question>{words}</Question>
            <Text>This is an example, so nobody answers.</Text>
          </div>
        ))}
      </div>
      <form onSubmit={send} className="sticky bottom-0 flex flex-col gap-2 bg-card pb-4">
        <div className="rounded-xl bg-muted">
          {context}
          <div className="flex flex-col gap-2 rounded-xl border border-input bg-card p-2 shadow-card">
            <Textarea
              aria-label="Your question"
              placeholder="Ask a follow-up..."
              value={text}
              onValueChange={setText}
              className="resize-none border-transparent"
            />
            <div className="flex items-center justify-end gap-2">
              <IconButton aria-label="Dictate">
                <Line icon={Mic} />
              </IconButton>
              <IconButton type="submit" variant="primary" aria-label="Send" className="rounded-full">
                <Line icon={ArrowUp} />
              </IconButton>
            </div>
          </div>
        </div>
        {note && (
          <Text size="label" className="px-2">
            {note}
          </Text>
        )}
      </form>
    </div>
  )
}
