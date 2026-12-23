/* A conversation, built with Message, Bubble and InputGroup. */
import { Bubble, BubbleContent } from 'minerva-ui-lib/components/bubble'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from 'minerva-ui-lib/components/collapsible'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from 'minerva-ui-lib/components/input-group'
import { Message, MessageContent } from 'minerva-ui-lib/components/message'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'minerva-ui-lib/components/table'
import { Text } from 'minerva-ui-lib/components/text'
import { ArrowUpIcon, ChevronRightIcon, CircleCheckIcon, MicIcon } from 'minerva-ui-lib/icons'
import { type FormEvent, type ReactElement, type ReactNode, useState } from 'react'

/** What the person wrote. */
export function Question({ children }: { children: ReactNode }): ReactElement {
  return (
    <Message align="end">
      <MessageContent>
        <Bubble variant="muted">
          <BubbleContent>
            <span className="sr-only">You: </span>
            {children}
          </BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  )
}

/** What the assistant looked at, closed until somebody asks. */
export function Lookup({ title, children }: { title: string; children: ReactNode }): ReactElement {
  return (
    <Collapsible variant="plain" className="flex flex-col gap-1">
      <CollapsibleTrigger className="group/lookup flex min-h-6 w-fit cursor-pointer items-center gap-2 font-body text-label font-light pointer-coarse:min-h-11">
        <CircleCheckIcon />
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

export interface Column {
  label: string
  /** For a phone. */
  short?: string
}

/** The first column names the row, the others are numbers. */
export function Figures({ label, columns, rows }: { label: string; columns: readonly Column[]; rows: readonly (readonly string[])[] }): ReactElement {
  return (
    <Table layout="fixed" aria-label={label}>
      <TableHeader>
        <TableRow>
          {columns.map(({ label: name, short }, index) => (
            <TableHead key={name} short={short} className={index === 0 ? 'w-20 pl-0' : 'text-end last:pr-0'}>
              {name}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row[0]}>
            {row.map((cell, index) => (
              <TableCell key={columns[index]?.label} className={index === 0 ? 'pl-0 whitespace-nowrap' : 'text-end tabular-nums last:pr-0'}>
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
        <Message>
          <MessageContent>{children}</MessageContent>
        </Message>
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
          <InputGroup className="rounded-xl shadow-card">
            <InputGroupTextarea aria-label="Your question" placeholder="Ask a follow-up..." value={text} onValueChange={setText} />
            <InputGroupAddon align="block-end">
              <InputGroupButton size="icon-sm" aria-label="Dictate" className="ml-auto">
                <MicIcon />
              </InputGroupButton>
              <InputGroupButton type="submit" variant="primary" size="icon-sm" aria-label="Send" className="rounded-full">
                <ArrowUpIcon />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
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
