import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from 'minerva-ui-lib/components/dropdown-menu'
import { IconButton } from 'minerva-ui-lib/components/icon-button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'minerva-ui-lib/components/table'
import { EllipsisIcon } from 'minerva-ui-lib/icons'
import { UntrustedText } from 'minerva-ui-lib/security'
import { useState } from 'react'
import { expect, screen, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { type Email, quarantined, Toasts, useUndoToast } from '../views/frame.tsx'

const meta = preview.meta({ title: 'Patterns/Table with row actions', parameters: { grounds: ['paper', 'night'], a11y: { context: 'body' } } })

/** One menu for each row. Its button is named by Minerva's own number, not by the attacker's subject. */
function Emails() {
  const [rows, setRows] = useState<readonly Email[]>(quarantined)
  const showUndo = useUndoToast()
  function release(email: Email): void {
    const before = rows
    setRows(rows.filter(({ id }) => id !== email.id))
    showUndo(`Email ${email.id} released`, 'It is back in the inboxes.', () => setRows(before))
  }
  return (
    <div className="m-6 rounded-xl bg-card p-4 text-card-foreground shadow-card">
      <Table aria-label="Emails in quarantine" className="min-w-lg">
        <TableHeader>
          <TableRow>
            <TableHead>Number</TableHead>
            <TableHead>Subject</TableHead>
            <TableHead>Reason</TableHead>
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((email) => (
            <TableRow key={email.id}>
              <TableCell>{email.id}</TableCell>
              <TableCell>
                <UntrustedText text={email.subject} maxLength={80} />
              </TableCell>
              <TableCell>{email.reason}</TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger render={<IconButton aria-label={`Actions for email ${email.id}`} />}>
                    <EllipsisIcon />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>View findings</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => release(email)}>Release email</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

const View = () => (
  <Toasts>
    <Emails />
  </Toasts>
)

async function play({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> {
  const canvas = within(canvasElement)
  canvas.getByRole('button', { name: 'Actions for email 4711' }).focus()
  await userEvent.keyboard('{Enter}')
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Release email' }))
  await expect(canvas.queryByText('4711')).toBeNull()
  await userEvent.click(await screen.findByRole('button', { name: 'Undo' }))
  await expect(canvas.getByText('4711')).toBeVisible()
}

export const OnPaper = meta.story({ name: 'On Paper', globals: { ground: 'paper' }, render: () => <View />, play })
export const OnMidnight = meta.story({ name: 'On Midnight', globals: { ground: 'night' }, render: () => <View />, play })
