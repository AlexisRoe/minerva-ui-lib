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
  { value: 'ar', title: 'العربية' },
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

/** The same words, and a page from right to left. Shows the layout of Arabic in words that everybody here can read. */
function turn(i18n: I18n): I18n {
  const dir = i18n.dir.bind(i18n)
  i18n.dir = (language) => (language === undefined ? 'rtl' : dir(language))
  return i18n
}

const instances = new Map<string, I18n>(LANGUAGES.map(({ value }) => [value, create(value)]))
const turned = new Map<string, I18n>(LANGUAGES.map(({ value }) => [value, turn(create(value))]))

/**
 * The texts for a value of the switch. English for anything else, such as an old address.
 * @param direction - `rtl` turns the page around. Anything else leaves it to the language
 */
export function i18nFor(language: unknown, direction?: unknown): I18n {
  const all = direction === 'rtl' ? turned : instances
  return (all.get(String(language)) ?? all.get('en')) as I18n
}
