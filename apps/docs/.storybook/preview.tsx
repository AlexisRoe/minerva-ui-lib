import './tailwind.css'
import addonA11y from '@storybook/addon-a11y'
import addonDocs from '@storybook/addon-docs'
import { definePreview } from '@storybook/react-vite'
import type { ReactNode } from 'react'
import { assertContrast } from './contrast-guard.ts'

type Ground = 'paper' | 'night'

/** A story lists the grounds it allows (spec 10.1). The toolbar switch respects that. */
function GroundFrame({ ground, children }: { ground: Ground; children: ReactNode }): ReactNode {
  document.documentElement.dataset.ground = ground
  return children
}

export default definePreview({
  addons: [addonDocs(), addonA11y()],
  globalTypes: {
    ground: {
      description: 'The ground on <html> (spec 5.4)',
      toolbar: {
        title: 'Ground',
        icon: 'contrast',
        items: [
          { value: 'paper', title: 'Paper' },
          { value: 'night', title: 'Midnight' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    ground: 'paper',
    viewport: { value: undefined, isRotated: false },
  },
  parameters: {
    layout: 'fullscreen',
    grounds: ['paper', 'night'] satisfies Ground[],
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
    (Story, { globals, parameters }) => {
      const allowedGrounds = (parameters.grounds ?? ['paper']) as Ground[]
      const wanted = globals.ground as Ground
      const ground = allowedGrounds.includes(wanted) ? wanted : (allowedGrounds[0] ?? 'paper')
      return (
        <GroundFrame ground={ground}>
          <Story />
        </GroundFrame>
      )
    },
  ],
  async afterEach({ canvasElement }) {
    await assertContrast(canvasElement)
  },
})
