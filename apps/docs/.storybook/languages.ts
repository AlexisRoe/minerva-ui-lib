import { createI18n, type I18n } from '../../../packages/ui/src/i18n/index.ts'
import { uiEn } from '../../../packages/ui/src/i18n/ui.en.ts'

/** What the language switch in the toolbar offers. */
export const LANGUAGES = [
  { value: 'en', title: 'English' },
  { value: 'de', title: 'Deutsch' },
  { value: 'es', title: 'Español' },
  { value: 'fr', title: 'Français' },
  { value: 'nl', title: 'Nederlands' },
  { value: 'pt', title: 'Português (Portugal)' },
  { value: 'zh', title: '中文 (简体)' },
  { value: 'en-XA', title: 'Longer words (test)' },
] as const

type Strings = { readonly [key: string]: string | Strings }

const DOUBLED: Readonly<Record<string, string>> = { a: 'áa', e: 'ée', i: 'íi', o: 'óo', u: 'úu' }

/**
 * Makes words about a third longer, as in German or Finnish, and still readable. So we see where a
 * text breaks the layout before the first translation exists. The brackets show where one is cut
 * off, and a word without accents is one that the library does not translate.
 *
 * @param words - one text. Placeholders such as `{{count}}` stay as they are
 */
export function longer(words: string): string {
  return `[${words.replace(/\{\{.*?\}\}|[aeiou]/g, (found) => DOUBLED[found] ?? found)}]`
}

const each = (strings: Strings): Strings =>
  Object.fromEntries(Object.entries(strings).map(([key, value]) => [key, typeof value === 'string' ? longer(value) : each(value)]))

/** A missing translation fails the story (spec section 7). */
function create(language: string): I18n {
  const i18n = createI18n({
    languages: [language],
    fallback: language,
    onMissingKey: (missing, namespace, key) => {
      throw new Error(`Missing translation "${namespace}:${key}" for "${missing}".`)
    },
  })
  // Not "deep": that would write into the English texts, which all instances share.
  if (language === 'en-XA') i18n.addResourceBundle(language, 'ui', each(uiEn), false, true)
  return i18n
}

const instances = new Map<string, I18n>(LANGUAGES.map(({ value }) => [value, create(value)]))

/** The texts for a value of the switch. English for anything else, such as an old address. */
export function i18nFor(language: unknown): I18n {
  return (instances.get(String(language)) ?? instances.get('en')) as I18n
}
