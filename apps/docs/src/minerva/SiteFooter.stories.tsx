import { Logo } from 'minerva-ui-lib/brand'
import { Badge } from 'minerva-ui-lib/components/badge'
import {
  SiteFooter,
  SiteFooterAside,
  SiteFooterColumn,
  SiteFooterLink,
  SiteFooterList,
  SiteFooterNav,
  SiteFooterTitle,
} from 'minerva-ui-lib/minerva/site-footer'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'
import { Footer } from './parts.tsx'

const meta = preview.meta({
  title: 'Minerva/SiteFooter',
  component: SiteFooter,
  parameters: { grounds: ['paper', 'night'] },
})

const Page = () => (
  <div className="p-6">
    <Footer />
  </div>
)

const named = async ({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> => {
  const nav = within(canvasElement).getByRole('navigation', { name: 'Footer' })
  // Each list carries the name of its column.
  const list = within(nav).getByRole('list', { name: 'Educate' })
  await expect(within(list).getByRole('link', { name: 'Lessons' })).toHaveAttribute('href', '/lessons')
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth)
}

const wide = { value: 'w1280', isRotated: false }

/** At the end of every page of a website. One column for each capability, and what belongs to the whole site beside them. */
export const OnPaper = meta.story({
  name: 'With three columns on Paper',
  globals: { ground: 'paper', viewport: wide },
  render: () => (
    <div className="p-6">
      <SiteFooter>
        <SiteFooterAside>
          <Logo title="Minerva" />
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">MIT licence</Badge>
            <Badge variant="secondary">All services running</Badge>
          </div>
        </SiteFooterAside>
        <SiteFooterNav>
          <SiteFooterColumn>
            <SiteFooterTitle>Report</SiteFooterTitle>
            <SiteFooterList>
              <li>
                <SiteFooterLink href="/outlook-add-on">Outlook add-on</SiteFooterLink>
              </li>
              <li>
                <SiteFooterLink href="/how-to-report">How to report</SiteFooterLink>
              </li>
            </SiteFooterList>
          </SiteFooterColumn>
          <SiteFooterColumn>
            <SiteFooterTitle>Respond</SiteFooterTitle>
            <SiteFooterList>
              <li>
                <SiteFooterLink href="/quarantine">Quarantine</SiteFooterLink>
              </li>
              <li>
                <SiteFooterLink href="/feedback">Feedback</SiteFooterLink>
              </li>
            </SiteFooterList>
          </SiteFooterColumn>
          <SiteFooterColumn>
            <SiteFooterTitle>Educate</SiteFooterTitle>
            <SiteFooterList>
              <li>
                <SiteFooterLink href="/lessons">Lessons</SiteFooterLink>
              </li>
              <li>
                <SiteFooterLink href="/security-terms">Security terms</SiteFooterLink>
              </li>
            </SiteFooterList>
          </SiteFooterColumn>
        </SiteFooterNav>
      </SiteFooter>
    </div>
  ),
  play: async (context) => {
    await named(context)
    await expectMeasures(slot(context.canvasElement, 'site-footer-link'), { ink: '#000000' })
  },
})

/** For a small site. Leave out the parts you don't need. */
export const OneColumn = meta.story({
  name: 'With one column',
  globals: { ground: 'paper', viewport: wide },
  render: () => (
    <div className="p-6">
      <SiteFooter>
        <SiteFooterAside>
          <Logo title="Minerva" />
        </SiteFooterAside>
        <SiteFooterNav>
          <SiteFooterColumn>
            <SiteFooterTitle>Educate</SiteFooterTitle>
            <SiteFooterList>
              <li>
                <SiteFooterLink href="/lessons">Lessons</SiteFooterLink>
              </li>
              <li>
                <SiteFooterLink href="/security-terms">Security terms</SiteFooterLink>
              </li>
            </SiteFooterList>
          </SiteFooterColumn>
        </SiteFooterNav>
      </SiteFooter>
    </div>
  ),
  play: named,
})

/** The same footer on Midnight. */
export const OnMidnight = OnPaper.extend({ name: 'With three columns on Midnight', globals: { ground: 'night' }, play: named })

/** Five columns and the language select, as the example website uses them. */
export const FiveColumns = meta.story({
  name: 'With five columns',
  tags: ['test-only'],
  globals: { ground: 'paper', viewport: wide },
  render: () => <Page />,
  play: async (context) => {
    await named(context)
    await expect(within(context.canvasElement).getAllByRole('heading', { level: 2 })).toHaveLength(5)
  },
})

export const FiveColumnsOnMidnight = FiveColumns.extend({ name: 'With five columns on Midnight', globals: { ground: 'night' }, play: named })

export const Narrow = meta.story({
  name: 'At 320px',
  tags: ['test-only'],
  globals: { ground: 'paper', viewport: { value: 'w320', isRotated: false } },
  render: () => <Page />,
  play: named,
})
