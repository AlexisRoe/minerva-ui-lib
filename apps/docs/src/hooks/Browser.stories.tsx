import { Button } from 'minerva-ui-lib/components/button'
import { ButtonGroup } from 'minerva-ui-lib/components/button-group'
import { Text } from 'minerva-ui-lib/components/text'
import { useCopyToClipboard } from 'minerva-ui-lib/hooks/use-copy-to-clipboard'
import { useDownload } from 'minerva-ui-lib/hooks/use-download'
import { navigate, useHashRoute } from 'minerva-ui-lib/hooks/use-hash-route'
import { useMediaQuery } from 'minerva-ui-lib/hooks/use-media-query'
import { useNetworkState } from 'minerva-ui-lib/hooks/use-network-state'
import { useOrientation } from 'minerva-ui-lib/hooks/use-orientation'
import { usePreferredLanguage } from 'minerva-ui-lib/hooks/use-preferred-language'
import { useVisibilityChange } from 'minerva-ui-lib/hooks/use-visibility-change'
import { useState } from 'react'
import { expect, spyOn, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'

const meta = preview.meta({ title: 'Hooks/Browser', parameters: { layout: 'centered', grounds: ['paper', 'night'] } })

/** Copies a number, and says whether it worked. */
export const UseCopyToClipboard = meta.story({
  name: 'useCopyToClipboard',
  render: function CaseNumber() {
    const [state, copy] = useCopyToClipboard()
    return (
      <div className="flex w-72 flex-col items-start gap-4">
        <Text>Case 4711</Text>
        <Button variant="secondary" onClick={() => copy('4711')}>
          Copy case number
        </Button>
        <Text role="status">{state === 'copied' ? 'Copied.' : state === 'failed' ? 'Not copied. Select the text and copy it.' : ''}</Text>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const status = within(canvasElement).getByRole('status')
    const writeText = spyOn(navigator.clipboard, 'writeText').mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('Denied'))
    try {
      await userEvent.tab()
      await userEvent.keyboard('{Enter}')
      await waitFor(() => expect(status).toHaveTextContent('Copied.'))
      await expect(writeText).toHaveBeenCalledWith('4711')
      await userEvent.keyboard(' ')
      await waitFor(() => expect(status).toHaveTextContent('Not copied. Select the text and copy it.'))
    } finally {
      writeText.mockRestore()
    }
  },
})

/** Saves a small table. The file is made on this device. */
export const UseDownload = meta.story({
  name: 'useDownload',
  render: function SaveReports() {
    const download = useDownload()
    return <Button onClick={() => download('team,reports\nFinance,12\nSales,7\n', 'reports.csv', 'text/csv')}>Save as CSV</Button>
  },
  play: async () => {
    // Kept from the browser, or every test run would save a file.
    const click = spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined)
    try {
      await userEvent.tab()
      await userEvent.keyboard('{Enter}')
      await expect(click).toHaveBeenCalledTimes(1)
      await expect(click.mock.contexts[0]).toHaveAttribute('download', 'reports.csv')
    } finally {
      click.mockRestore()
    }
  },
})

/** Switch the network off to see it change. */
export const UseNetworkState = meta.story({
  name: 'useNetworkState',
  render: function Connection() {
    const { online, effectiveType } = useNetworkState()
    return (
      <Text role="status" className="w-72">
        {online ? 'You are online.' : 'You are offline. What you see may be old.'}
        {effectiveType && ` The connection feels like ${effectiveType}.`}
      </Text>
    )
  },
  play: async ({ canvasElement }) => {
    const status = within(canvasElement).getByRole('status')
    const onLine = spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    window.dispatchEvent(new Event('offline'))
    await waitFor(() => expect(status).toHaveTextContent('You are offline.'))
    onLine.mockRestore()
    window.dispatchEvent(new Event('online'))
    await waitFor(() => expect(status).toHaveTextContent('You are online.'))
  },
})

/** A date in the way your browser is set. */
export const UsePreferredLanguage = meta.story({
  name: 'usePreferredLanguage',
  render: function Received() {
    const language = usePreferredLanguage()
    const date = new Intl.DateTimeFormat(language, { dateStyle: 'long' }).format(new Date(2026, 11, 24))
    return (
      <Text className="w-72">
        Your browser asks for {language}. Received: {date}
      </Text>
    )
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText(/2026/)).toHaveTextContent(navigator.language)
  },
})

/** Make the window narrower than 48rem to see it change. */
export const UseMediaQuery = meta.story({
  name: 'useMediaQuery',
  render: function Layout() {
    const wide = useMediaQuery('(min-width: 48rem)')
    return (
      <Text role="status" className="w-72">
        {wide ? 'There is room for a column at the side.' : 'The menu opens as a drawer.'}
      </Text>
    )
  },
  play: async ({ canvasElement }) => {
    const wide = window.matchMedia('(min-width: 48rem)').matches
    await expect(within(canvasElement).getByRole('status')).toHaveTextContent(wide ? 'There is room' : 'The menu opens as a drawer.')
  },
})

/** Turn a phone or tablet to see it change. */
export const UseOrientation = meta.story({
  name: 'useOrientation',
  render: function Screen() {
    const { angle, type } = useOrientation()
    return (
      <Text className="w-72">
        The screen is {type.startsWith('portrait') ? 'upright' : 'wide'}, turned by {angle} degrees.
      </Text>
    )
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText(/^The screen is/)).toHaveTextContent(`${window.screen.orientation.angle} degrees`)
  },
})

/** Go to another tab and come back. */
export const UseVisibilityChange = meta.story({
  name: 'useVisibilityChange',
  render: function Visits() {
    const visible = useVisibilityChange()
    const [seen, setSeen] = useState({ visible, away: 0 })
    if (seen.visible !== visible) setSeen({ visible, away: seen.away + (visible ? 0 : 1) })
    return <Text className="w-72">Times you left this page: {seen.away}</Text>
  },
  play: async ({ canvasElement }) => {
    const state = spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden')
    document.dispatchEvent(new Event('visibilitychange'))
    await within(canvasElement).findByText('Times you left this page: 1')
    state.mockRestore()
    document.dispatchEvent(new Event('visibilitychange'))
  },
})

/** Two buttons that change only the part of the address after `#`. An unknown route shows the start page. */
export const UseHashRoute = meta.story({
  name: 'useHashRoute',
  render: function SmallTool() {
    const route = useHashRoute()
    return (
      <div className="flex w-72 flex-col items-start gap-4">
        <ButtonGroup aria-label="Pages">
          <Button variant="secondary" onClick={() => navigate('/start', { scrollToTop: false })}>
            Start
          </Button>
          <Button variant="secondary" onClick={() => navigate('/settings', { scrollToTop: false })}>
            Settings
          </Button>
        </ButtonGroup>
        <Text role="status">{route === '/settings' ? 'Here you change the settings.' : 'Here you start.'}</Text>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Settings' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await canvas.findByText('Here you change the settings.')
    navigate('/<b>nowhere</b>', { scrollToTop: false })
    await canvas.findByText('Here you start.')
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
  },
})
