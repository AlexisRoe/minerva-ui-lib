import { Accordion } from 'minerva-ui-lib/components/accordion'
import { ContextMenuRadioGroup } from 'minerva-ui-lib/components/context-menu'
import { DropdownMenuRadioGroup } from 'minerva-ui-lib/components/dropdown-menu'
import { NavigationMenu } from 'minerva-ui-lib/components/navigation-menu'
import { RadioGroup } from 'minerva-ui-lib/components/radio-group'
import { Tabs } from 'minerva-ui-lib/components/tabs'
import { describe, expect, expectTypeOf, it } from 'vitest'

/*
 * The type checker is the test here: `pnpm typecheck` reads this file. Each component must take a
 * setter for the app's own type, tell a handler that type, and refuse a handler for another one.
 */

type Sort = 'newest' | 'oldest'
const sort = 'newest' as Sort
const setSort = (_: Sort): void => {}
const setSortOrNone = (_: Sort | null): void => {}
const setSorts = (_: Sort[]): void => {}
const setNumber = (_: number): void => {}

describe('the type of a value', () => {
  it('is the type of the app, in every component that has a value', () => {
    const accepted = [
      <RadioGroup key="radio" value={sort} onValueChange={setSort} />,
      <DropdownMenuRadioGroup key="dropdown" value={sort} onValueChange={setSort} />,
      <ContextMenuRadioGroup key="context" value={sort} onValueChange={setSort} />,
      <Tabs key="tabs" value={sort} onValueChange={setSort} />,
      <NavigationMenu key="navigation" value={sort} onValueChange={setSortOrNone} />,
      <Accordion key="accordion" value={[sort]} onValueChange={setSorts} />,
    ]
    expect(accepted).toHaveLength(6)
  })

  it('reaches a handler written in place', () => {
    const inferred = [
      <DropdownMenuRadioGroup key="dropdown" value={sort} onValueChange={(value) => expectTypeOf(value).toEqualTypeOf<Sort>()} />,
      <ContextMenuRadioGroup key="context" value={sort} onValueChange={(value) => expectTypeOf(value).toEqualTypeOf<Sort>()} />,
      <Tabs key="tabs" value={sort} onValueChange={(value) => expectTypeOf(value).toEqualTypeOf<Sort>()} />,
      <NavigationMenu key="navigation" value={sort} onValueChange={(value) => expectTypeOf(value).toEqualTypeOf<Sort | null>()} />,
      <Accordion key="accordion" value={[sort]} onValueChange={(value) => expectTypeOf(value).toEqualTypeOf<Sort[]>()} />,
    ]
    expect(inferred).toHaveLength(5)
  })

  it('refuses a handler for another type', () => {
    const refused = [
      // @ts-expect-error the value is no number
      <DropdownMenuRadioGroup key="dropdown" value={sort} onValueChange={setNumber} />,
      // @ts-expect-error the value is no number
      <ContextMenuRadioGroup key="context" value={sort} onValueChange={setNumber} />,
      // @ts-expect-error the value is no number
      <Tabs key="tabs" value={sort} onValueChange={setNumber} />,
      // @ts-expect-error `null` closes the panel, and this handler does not expect it
      <NavigationMenu key="navigation" value={sort} onValueChange={setSort} />,
      // @ts-expect-error the value is a list
      <Accordion key="accordion" value={[sort]} onValueChange={setSort} />,
    ]
    expect(refused).toHaveLength(5)
  })

  it('can be left out', () => {
    const plain = [<Tabs key="tabs" defaultValue="message" />, <Tabs key="none" />, <Accordion key="accordion" />, <NavigationMenu key="navigation" />]
    expect(plain).toHaveLength(4)
  })
})
