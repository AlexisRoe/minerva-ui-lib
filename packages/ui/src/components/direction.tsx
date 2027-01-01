import { DirectionProvider } from '@base-ui/react/direction-provider'
import { useRender } from '@base-ui/react/use-render'
import { type ReactElement, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { PartContext, type PartLanguage } from '../lib/direction.ts'

/*
 * The whole page needs none of this: `createI18n` and `MinervaProviders` follow its language. The
 * direction comes from the language, so that nobody can set one without the other.
 */

/** Every prop of `<div>` except `lang` and `dir`, and these. */
export type DirectionProps = Omit<useRender.ComponentProps<'div'>, 'lang' | 'dir'> & {
  /** The language of this part, such as `ar` or `en`. The direction follows from it. */
  language: string
  /** Renders another element, such as `<section>`. */
  render?: useRender.ComponentProps<'div'>['render']
}

/**
 * A part of the page in another language. The layout inside, the arrow keys, and what opens from
 * inside follow its direction. The words of the library stay in the language of the app.
 * @renders `<div>`
 */
export function Direction({ language, render, ref, children, ...props }: DirectionProps): ReactElement {
  const { i18n } = useTranslation('ui')
  const dir = i18n.dir(language)
  const part = useMemo<PartLanguage>(() => ({ lang: language, dir }), [language, dir])
  const element = useRender({ defaultTagName: 'div', render, ref, props: { 'data-slot': 'direction', ...props, ...part, children } })
  return (
    <PartContext value={part}>
      <DirectionProvider direction={dir}>{element}</DirectionProvider>
    </PartContext>
  )
}
