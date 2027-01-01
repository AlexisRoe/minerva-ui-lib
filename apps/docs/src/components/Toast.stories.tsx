import { Button } from 'minerva-ui-lib/components/button'
import { createToastManager, Toaster, type ToasterProps } from 'minerva-ui-lib/components/toast'
import { useState } from 'react'
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({
  title: 'Components/Toast',
  component: Toaster,
  // Toasts render in a portal on body, so axe checks the whole page.
  parameters: { layout: 'centered', grounds: ['light', 'dark'], a11y: { context: 'body' } },
})

const onUndo = fn()

/** Each story has its own queue. An app uses the ready-made `toast` instead. */
function Release(props: Omit<ToasterProps, 'toastManager'>) {
  const [manager] = useState(() => createToastManager())
  function release() {
    const id = manager.add({
      title: 'Email released',
      description: 'It is back in 12 inboxes.',
      actionProps: {
        children: 'Undo',
        onClick: () => {
          onUndo()
          manager.close(id)
        },
      },
    })
  }
  return (
    <div className="flex gap-2.5">
      <Button onClick={release}>Release email</Button>
      <Button variant="secondary" onClick={() => manager.add({ title: 'Link copied' })}>
        Copy link
      </Button>
      <Toaster toastManager={manager} {...props} />
    </div>
  )
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const press = (canvasElement: HTMLElement, name: string) => userEvent.click(within(canvasElement).getByRole('button', { name }))

/** Confirms an action at once and offers the way back. It stays until people undo or dismiss it. */
export const Undo = meta.story({
  name: 'With Undo',
  render: function ReleaseEmail() {
    // Only this page needs a queue for each example. In an app, use `toast` and one `<Toaster />`.
    const [toast] = useState(() => createToastManager())
    function release() {
      const id = toast.add({
        title: 'Email released',
        description: 'It is back in 12 inboxes.',
        actionProps: { children: 'Undo', onClick: () => toast.close(id) },
      })
    }
    return (
      <>
        <Button onClick={release}>Release email</Button>
        <Toaster toastManager={toast} />
      </>
    )
  },
  play: async ({ canvasElement }) => {
    await press(canvasElement, 'Release email')
    const released = await screen.findByRole('dialog', { name: 'Email released' })
    await userEvent.click(within(released).getByRole('button', { name: 'Undo' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  },
})

/** For a small thing that worked and needs no way back. It goes away by itself. */
export const Confirmation = meta.story({
  name: 'Short confirmation',
  render: function CopyLink() {
    // Only this page needs a queue for each example. In an app, use `toast` and one `<Toaster />`.
    const [toast] = useState(() => createToastManager())

    return (
      <>
        <Button variant="secondary" onClick={() => toast.add({ title: 'Link copied' })}>
          Copy link
        </Button>
        <Toaster toastManager={toast} />
      </>
    )
  },
  play: async ({ canvasElement }) => {
    await press(canvasElement, 'Copy link')
    await waitFor(() => expect(screen.getByRole('dialog', { name: 'Link copied' })).toBeVisible())
  },
})

/** When the message is longer: `timeout` gives people more time to read it. */
export const MoreTime = meta.story({
  name: 'More time to read',
  render: function SendSummary() {
    // Only this page needs a queue for each example. In an app, use `toast` and one `<Toaster />`.
    const [toast] = useState(() => createToastManager())

    return (
      <>
        <Button variant="secondary" onClick={() => toast.add({ title: 'Summary sent', description: 'Your teams get it by email in a few minutes.' })}>
          Send summary
        </Button>
        <Toaster toastManager={toast} timeout={10000} />
      </>
    )
  },
  play: async ({ canvasElement }) => {
    await press(canvasElement, 'Send summary')
    await waitFor(() => expect(screen.getByRole('dialog', { name: 'Summary sent' })).toBeVisible())
  },
})

/** The plain toast goes after its timeout. The one with an action stays. */
export const Timeout = meta.story({
  tags: ['test-only'],
  name: 'A toast with an action stays',
  render: () => <Release timeout={300} />,
  play: async ({ canvasElement }) => {
    onUndo.mockClear()
    await press(canvasElement, 'Release email')
    await press(canvasElement, 'Copy link')
    await expect(await screen.findByRole('dialog', { name: 'Link copied' })).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Link copied' })).toBeNull(), { timeout: 3000 })
    await pause(600)
    const released = screen.getByRole('dialog', { name: 'Email released' })
    await expect(released).toHaveAccessibleDescription('It is back in 12 inboxes.')
    await userEvent.click(within(released).getByRole('button', { name: 'Undo' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await expect(onUndo).toHaveBeenCalledTimes(1)
  },
})

/** F6 moves focus to the toasts; Tab reaches Undo and the close button. */
export const Keyboard = meta.story({
  tags: ['test-only'],
  name: 'Keyboard',
  render: () => <Release />,
  play: async ({ canvasElement }) => {
    await press(canvasElement, 'Release email')
    const released = await screen.findByRole('dialog', { name: 'Email released' })
    await expect(screen.getByRole('region', { name: 'Notifications' })).toContainElement(released)
    await userEvent.keyboard('{F6}')
    await waitFor(() => expect(screen.getByRole('region', { name: 'Notifications' })).toHaveFocus())
    await userEvent.tab()
    await expect(released).toHaveFocus()
    await userEvent.tab()
    await expect(within(released).getByRole('button', { name: 'Undo' })).toHaveFocus()
    await userEvent.tab()
    await expect(within(released).getByRole('button', { name: 'Dismiss' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  },
})

/** Hover opens the stack: both toasts readable, 12px apart, and Undo can be pressed. */
export const Expanded = meta.story({
  tags: ['test-only'],
  name: 'Hover opens the stack',
  render: () => <Release timeout={0} />,
  play: async ({ canvasElement }) => {
    onUndo.mockClear()
    await press(canvasElement, 'Release email')
    await press(canvasElement, 'Copy link')
    const copied = await screen.findByRole('dialog', { name: 'Link copied' })
    const released = screen.getByRole('dialog', { name: 'Email released' })
    await waitFor(() => expect(copied).toBeVisible())
    await userEvent.hover(copied)
    await waitFor(() => expect(Math.round(copied.getBoundingClientRect().top - released.getBoundingClientRect().bottom)).toBe(12))
    await waitFor(() => expect(within(released).getByText('It is back in 12 inboxes.')).toBeVisible())
    await userEvent.click(within(released).getByRole('button', { name: 'Undo' }))
    await waitFor(() => expect(released).not.toBeInTheDocument())
    await expect(onUndo).toHaveBeenCalledTimes(1)
  },
})

/** Two toasts, left open, so axe and the contrast check run on them. */
export const OnPaper = meta.story({
  tags: ['test-only'],
  name: 'Two toasts, light',
  globals: { ground: 'light' },
  render: () => <Release timeout={0} />,
  play: async ({ canvasElement }) => {
    await press(canvasElement, 'Release email')
    await press(canvasElement, 'Copy link')
    await waitFor(() => expect(screen.getByRole('dialog', { name: 'Link copied' })).toBeVisible())
    // The newest is in front; the older one waits behind it, blank.
    const content = (name: string) => screen.getByRole('dialog', { name }).querySelector('[data-slot="toast-content"]') as HTMLElement
    await waitFor(() => expect(getComputedStyle(content('Email released')).opacity).toBe('0'))
    await expect(getComputedStyle(content('Link copied')).opacity).toBe('1')
    // A close button that takes focus must not be hidden from screen readers.
    await expect(screen.getAllByRole('button', { name: 'Dismiss' })).toHaveLength(2)
  },
})

/** The stack on the dark ground, opened by focus, for the contrast check. */
export const OnMidnight = meta.story({
  tags: ['test-only'],
  name: 'Two toasts, dark',
  globals: { ground: 'dark' },
  render: () => <Release timeout={0} />,
  play: async ({ canvasElement }) => {
    await press(canvasElement, 'Release email')
    await press(canvasElement, 'Copy link')
    const copied = await screen.findByRole('dialog', { name: 'Link copied' })
    await waitFor(() => expect(copied).toBeVisible())
    await expect(getComputedStyle(copied).backgroundColor).toBe('rgb(20, 20, 20)')
    await userEvent.keyboard('{F6}')
    await userEvent.tab()
    await expect(copied).toHaveFocus()
    // Focus opens the stack, like hover.
    await expect(copied).toHaveAttribute('data-expanded')
    await expect(getComputedStyle(copied).boxShadow).toContain('rgb(255, 255, 255) 0px 0px 0px 4px')
  },
})

/** The same on a page from right to left. */
export const RightToLeft = Keyboard.extend({ name: 'Right to left', tags: ['test-only'], globals: { direction: 'rtl' } })
