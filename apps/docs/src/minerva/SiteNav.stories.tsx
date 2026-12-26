import { Logo } from 'minerva-ui-lib/brand'
import { buttonVariants } from 'minerva-ui-lib/components/button'
import { Link } from 'minerva-ui-lib/components/link'
import { NavigationMenu, NavigationMenuItem, NavigationMenuLink, NavigationMenuList } from 'minerva-ui-lib/components/navigation-menu'
import { SiteNav, SiteNavActions, SiteNavBrand, SiteNavLinks, SiteNavMenu } from 'minerva-ui-lib/minerva/site-nav'
import { expect, screen, userEvent, waitFor, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'
import { Navigation, sections } from './parts.tsx'

const meta = preview.meta({
  title: 'Minerva/SiteNav',
  component: SiteNav,
  parameters: { grounds: ['light', 'dark'] },
})

const Page = () => (
  <div className="pb-24">
    <Navigation current="Report" />
  </div>
)

const wide = { value: 'w1280', isRotated: false }

/** At the top of every page of a website. The sections are written twice: for the bar, and for the menu on small screens. */
export const OnPaper = meta.story({
  name: 'With sections and one action',
  globals: { ground: 'light', viewport: wide },
  render: () => (
    <div className="pb-24">
      <SiteNav>
        <SiteNavBrand>
          <Link href="/" aria-label="Minerva, start page">
            <Logo size={24} />
          </Link>
        </SiteNavBrand>
        <SiteNavLinks>
          <NavigationMenu>
            <NavigationMenuList>
              {sections.map((name) => (
                <NavigationMenuItem key={name}>
                  <NavigationMenuLink href={`/${name.toLowerCase()}`} active={name === 'Report'}>
                    {name}
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
        </SiteNavLinks>
        <SiteNavActions>
          <Link href="/sign-in" className={buttonVariants({ variant: 'ghost' }).concat(' no-underline max-lg:hidden')}>
            Sign in
          </Link>
          <Link href="/report" className={buttonVariants().concat(' no-underline')}>
            Report email
          </Link>
          <SiteNavMenu>
            <NavigationMenu className="max-w-none flex-none">
              <NavigationMenuList className="flex-col items-stretch">
                {sections.map((name) => (
                  <NavigationMenuItem key={name}>
                    <NavigationMenuLink href={`/${name.toLowerCase()}`} active={name === 'Report'}>
                      {name}
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                ))}
              </NavigationMenuList>
            </NavigationMenu>
            <Link href="/sign-in" className={buttonVariants({ variant: 'secondary' }).concat(' no-underline')}>
              Sign in
            </Link>
          </SiteNavMenu>
        </SiteNavActions>
      </SiteNav>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('banner')).toBeVisible()
    await expectMeasures(slot(canvasElement, 'site-nav'), { fill: '#FFFFFF', radius: '0px' })
    await expect(slot(canvasElement, 'site-nav')?.getBoundingClientRect().width).toBe(document.documentElement.clientWidth)
    // Logo, sections, actions: one row, and the same order for the keyboard.
    for (const name of ['Minerva, start page', ...sections, 'Sign in', 'Report email']) {
      await userEvent.tab()
      await expect(canvas.getByRole('link', { name })).toHaveFocus()
    }
    const tops = ['site-nav-brand', 'site-nav-links', 'site-nav-actions'].map((name) => {
      const box = slot(canvasElement, name)?.getBoundingClientRect()
      return Math.round((box?.top ?? 0) + (box?.height ?? 0) / 2)
    })
    await expect(new Set(tops).size).toBe(1)
  },
})

/** Without the primary button, for a page that has one of its own. */
export const OnMidnight = meta.story({
  name: 'Dark',
  tags: ['test-only'],
  globals: { ground: 'dark', viewport: wide },
  render: () => (
    <div className="pb-24">
      <Navigation current="Inspect" report={false} />
    </div>
  ),
})

const phone = { value: 'w320', isRotated: false }

/** One row, with the action in view, and the sections in the menu. */
async function openMenu(canvasElement: HTMLElement): Promise<HTMLElement> {
  await expect(window.innerWidth).toBe(320)
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  const canvas = within(canvasElement)
  await expect(canvas.queryByRole('link', { name: 'Inspect' })).toBeNull()
  canvas.getByRole('button', { name: 'Menu' }).focus()
  await userEvent.keyboard('{Enter}')
  const menu = await screen.findByRole('dialog', { name: 'Menu' })
  for (const name of [...sections, 'Sign in']) await expect(within(menu).getByRole('link', { name })).toBeVisible()
  await expect(within(menu).getByRole('link', { name: 'Report' })).toHaveAttribute('aria-current', 'page')
  return menu
}

export const Narrow = meta.story({
  name: 'At 320px',
  tags: ['test-only'],
  globals: { ground: 'light', viewport: phone },
  render: () => <Page />,
  play: async ({ canvas, canvasElement }) => {
    await expectMeasures(slot(canvasElement, 'site-nav'), { radius: '0px' })
    await expect(slot(canvasElement, 'site-nav')?.getBoundingClientRect().height).toBe(61)
    await expect(canvas.getByRole('link', { name: 'Report email' })).toBeVisible()
    // Escape closes the menu and gives focus back to its button.
    await openMenu(canvasElement)
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await expect(canvas.getByRole('button', { name: 'Menu' })).toHaveFocus()
  },
})

export const MenuOnPaper = meta.story({
  name: 'Open menu, light',
  tags: ['test-only'],
  parameters: { a11y: { context: 'body' } },
  globals: { ground: 'light', viewport: phone },
  render: () => <Page />,
  play: async ({ canvasElement }) => {
    await openMenu(canvasElement)
  },
})

export const MenuOnMidnight = meta.story({
  name: 'Open menu, dark',
  tags: ['test-only'],
  parameters: { a11y: { context: 'body' } },
  globals: { ground: 'dark', viewport: phone },
  render: () => <Page />,
  play: async ({ canvasElement }) => {
    await openMenu(canvasElement)
  },
})

/** In an app that changes pages without a reload, a link closes the menu and focus stays off its button. */
export const Follow = meta.story({
  name: 'A link closes the menu',
  tags: ['test-only'],
  globals: { ground: 'light', viewport: phone },
  render: () => <Page />,
  play: async ({ canvas, canvasElement }) => {
    const menu = await openMenu(canvasElement)
    const stay = (event: Event): void => event.preventDefault()
    document.addEventListener('click', stay)
    try {
      await userEvent.click(within(menu).getByRole('link', { name: 'Inspect' }))
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
      await expect(canvas.getByRole('button', { name: 'Menu' })).not.toHaveFocus()
    } finally {
      document.removeEventListener('click', stay)
    }
  },
})

/** On a site with one page, a link in the menu closes it and the page moves to the section, under the bar and not behind it. */
export const FollowOnSamePage = meta.story({
  name: 'A link in the menu to a part of the page',
  tags: ['test-only'],
  globals: { ground: 'light', viewport: phone },
  render: () => (
    <div className="pb-24">
      <SiteNav>
        <SiteNavBrand>
          <Link href="/" aria-label="Minerva, start page">
            <Logo size={24} />
          </Link>
        </SiteNavBrand>
        <SiteNavActions>
          <SiteNavMenu>
            <NavigationMenu className="max-w-none flex-none">
              <NavigationMenuList className="flex-col items-stretch">
                <NavigationMenuItem>
                  <NavigationMenuLink href="#findings">Findings</NavigationMenuLink>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>
          </SiteNavMenu>
        </SiteNavActions>
      </SiteNav>
      <div className="h-[200vh]" />
      <section id="findings" aria-label="Findings" className="h-[200vh] scroll-mt-24">
        The address of the sender is new.
      </section>
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Menu' }))
    const menu = await screen.findByRole('dialog', { name: 'Menu' })
    // Vitest's page has a <base>, and with one, "#findings" leads to another address.
    const base = document.querySelector('base')
    const next = base?.nextSibling ?? null
    const parent = base?.parentNode
    base?.remove()
    try {
      await userEvent.click(within(menu).getByRole('link', { name: 'Findings' }))
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    } finally {
      if (base) parent?.insertBefore(base, next)
    }
    await waitFor(() => expect(Math.round(canvas.getByRole('region', { name: 'Findings' }).getBoundingClientRect().top)).toBe(96))
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
  },
})

/** For a small site with few sections and nothing to start: only the logo and the sections. */
export const WithoutAction = meta.story({
  name: 'Without an action',
  globals: { ground: 'light', viewport: wide },
  render: () => (
    <div className="pb-24">
      <SiteNav>
        <SiteNavBrand>
          <Link href="/" aria-label="Minerva, start page">
            <Logo size={24} />
          </Link>
        </SiteNavBrand>
        <SiteNavLinks>
          <NavigationMenu>
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuLink href="/lessons">Lessons</NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink href="/docs" active>
                  Docs
                </NavigationMenuLink>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </SiteNavLinks>
        <SiteNavActions>
          <SiteNavMenu>
            <NavigationMenu className="max-w-none flex-none">
              <NavigationMenuList className="flex-col items-stretch">
                <NavigationMenuItem>
                  <NavigationMenuLink href="/lessons">Lessons</NavigationMenuLink>
                </NavigationMenuItem>
                <NavigationMenuItem>
                  <NavigationMenuLink href="/docs" active>
                    Docs
                  </NavigationMenuLink>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>
          </SiteNavMenu>
        </SiteNavActions>
      </SiteNav>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Docs' })).toHaveAttribute('aria-current', 'page')
    await expect(canvas.queryByRole('link', { name: 'Report email' })).toBeNull()
  },
})
