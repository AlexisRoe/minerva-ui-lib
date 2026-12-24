import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn.ts'
import { SafeLink, type SafeLinkProps } from '../security/safe-link.tsx'

/*
 * After the owner's screenshot (OPEN-QUESTIONS P6-15). The fill is behind the icon only, so a long
 * label never touches its edge.
 */

export type BottomNavProps = ComponentProps<'nav'>

/** Three to five main places at the bottom of an app made only for phones. Named "Main" unless you set `aria-label`. */
export function BottomNav({ className, children, ...props }: BottomNavProps): ReactElement {
  const { t } = useTranslation('ui')
  return (
    <nav
      data-slot="bottom-nav"
      aria-label={t('bottomNav.label')}
      className={cn(
        // Above the line that some phones draw at the bottom of the screen.
        'sticky bottom-[max(--spacing(2),env(safe-area-inset-bottom))] z-40 rounded-xl bg-card [--behind:var(--card)] p-2 text-card-foreground shadow-card ring-1 ring-border',
        className,
      )}
      {...props}
    >
      <ul className="flex list-none">{children}</ul>
    </nav>
  )
}

export type BottomNavItemProps = SafeLinkProps & {
  /** 20px. */
  icon: ReactNode
  /** Marks the place people are in. */
  active?: boolean | undefined
}

/** One place: an icon and one short word. The target is checked, as in Link. */
export function BottomNavItem({ icon, active = false, className, children, ...props }: BottomNavItemProps): ReactElement {
  return (
    <li className="min-w-0 flex-1">
      <SafeLink
        data-slot="bottom-nav-item"
        aria-current={active ? 'page' : undefined}
        className={cn(
          'group/place flex min-h-11 flex-col items-center gap-1 rounded-lg py-1 text-center font-body text-caption no-underline aria-[current]:font-medium',
          'in-data-[ground=night]:focus-visible:shadow-focus-ring-night',
          className,
        )}
        {...props}
      >
        <span className="flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-120 group-hover/place:bg-(--secondary-on-card) group-aria-[current]/place:bg-(--secondary-on-card)">
          {icon}
        </span>
        {children}
      </SafeLink>
    </li>
  )
}
