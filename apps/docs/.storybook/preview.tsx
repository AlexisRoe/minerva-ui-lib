import './tailwind.css'
import './docs.css'
import addonA11y from '@storybook/addon-a11y'
import addonDocs from '@storybook/addon-docs'
import { definePreview } from '@storybook/react-vite'
import { MinervaProviders } from 'minerva-ui-lib/app'
import type { ReactNode } from 'react'
import { type MockInstance, spyOn } from 'storybook/test'
import { assertContrast } from './contrast-guard.ts'
import { i18nFor, LANGUAGES } from './languages.ts'
import { storyCode } from './story-code.ts'

/* A console.error fails the story, unless the story expects it and clears the spy (spec section 9). */
let consoleError: MockInstance<typeof console.error> | undefined

type Ground = 'light' | 'dark'

/**
 * A story lists the grounds it allows (spec 10.1). The toolbar switch respects that. A story on
 * its own sets the ground on <html>, as an app does, so overlays in portals inherit it.
 *
 * A docs page shows several stories at once on the light ground, so each gets its ground on its own frame.
 * Overlays open in a portal on <body>, outside the frame, so a frame hands its ground to <html>
 * when someone presses or focuses inside it. The iframe also outlives navigation, so a docs page
 * first resets <html> to light; otherwise a dark story seen before would stay on it.
 */
function GroundFrame({ ground, docs, padded, children }: { ground: Ground; docs: boolean; padded: boolean; children: ReactNode }): ReactNode {
  if (!docs) {
    document.documentElement.dataset.ground = ground
    return children
  }
  document.documentElement.dataset.ground = 'light'
  const claim = (): void => {
    document.documentElement.dataset.ground = ground
  }
  return (
    <div data-ground={ground} className={`bg-background text-foreground ${padded ? 'p-6' : ''}`} onPointerDownCapture={claim} onFocusCapture={claim}>
      {children}
    </div>
  )
}

export default definePreview({
  addons: [addonDocs(), addonA11y()],
  globalTypes: {
    ground: {
      description: 'Light or dark: the ground on <html> (spec 5.4)',
      toolbar: {
        title: 'Ground',
        icon: 'contrast',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
    language: {
      description: 'The language of the texts that come from the library',
      toolbar: { title: 'Language', icon: 'globe', items: [...LANGUAGES], dynamicTitle: true },
    },
    direction: {
      description: 'Shows the layout of a language from right to left, in the words of any language',
      toolbar: {
        title: 'Direction',
        icon: 'transfer',
        items: [
          { value: 'language', title: 'Direction of the language' },
          { value: 'rtl', title: 'Right to left' },
        ],
        dynamicTitle: true,
      },
    },
    motion: {
      description: 'Shows a page to people who switched motion off on their device',
      toolbar: {
        title: 'Motion',
        icon: 'lightning',
        items: [
          { value: 'device', title: 'Motion as on this device' },
          { value: 'reduce', title: 'Reduced motion' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    ground: 'light',
    language: 'en',
    direction: 'language',
    motion: 'device',
    viewport: { value: undefined, isRotated: false },
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      // A story with this tag only tests something. It still runs, and stays off the docs page.
      stories: { filter: (story: { tags?: string[] }) => !story.tags?.includes('test-only') },
      source: { transform: storyCode },
    },
    grounds: ['light', 'dark'] satisfies Ground[],
    viewport: {
      options: {
        w320: { name: '320 (Outlook task pane)', styles: { width: '320px', height: '640px' } },
        w768: { name: '768', styles: { width: '768px', height: '1024px' } },
        w1280: { name: '1280', styles: { width: '1280px', height: '800px' } },
      },
    },
    a11y: {
      test: 'error',
      // color-contrast is replaced by assertContrast below (spec 5.2, rule 2).
      config: { rules: [{ id: 'color-contrast', enabled: false }] },
    },
  },
  decorators: [
    (Story, { globals, parameters, viewMode }) => {
      const allowedGrounds = (parameters.grounds ?? ['light', 'dark']) as Ground[]
      const wanted = globals.ground as Ground
      const ground = allowedGrounds.includes(wanted) ? wanted : (allowedGrounds[0] ?? 'light')
      const i18n = i18nFor(globals.language, globals.direction)
      document.documentElement.lang = i18n.language
      document.documentElement.dir = i18n.dir()
      document.documentElement.dataset.motion = String(globals.motion)
      return (
        <GroundFrame ground={ground} docs={viewMode === 'docs'} padded={parameters.layout === 'centered'}>
          {/* Toast stories bring their own Toaster, and a story that throws must fail its test. */}
          <MinervaProviders i18n={i18n} toast={false} errorBoundary={false}>
            <Story />
          </MinervaProviders>
        </GroundFrame>
      )
    },
  ],
  beforeEach() {
    consoleError = spyOn(console, 'error')
    return () => consoleError?.mockRestore()
  },
  async afterEach({ canvasElement, viewMode, globals, storyGlobals }) {
    // The checks belong to the story view and the tests. A docs page renders many stories at once.
    if (viewMode === 'docs') return
    // Tests look for English words and real motion. Somebody who uses a switch wants to see the
    // story, and an error here would cover it. Test runs never switch, so they check everything.
    if (globals.language !== (storyGlobals.language ?? 'en') || globals.motion !== (storyGlobals.motion ?? 'device')) return
    const calls = consoleError?.mock.calls ?? []
    if (calls.length > 0) throw new Error(`console.error was called:\n${calls.map((c) => c.map(String).join(' ')).join('\n')}`)
    // Overlays render in a portal on body, so check the whole document while one is open.
    const overlayOpen =
      document.querySelector(
        '[role=dialog], [role=alertdialog], [role=listbox], [role=menu], [data-slot=tooltip-content], [data-slot=navigation-menu-popup], [data-slot=toast]',
      ) !== null
    await assertContrast(overlayOpen ? document.body : canvasElement)
  },
})
