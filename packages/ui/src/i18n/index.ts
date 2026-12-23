import { createInstance, type i18n, type ResourceLanguage } from 'i18next'
import { type UiStrings, uiEn } from './ui.en.ts'

export type { i18n as I18n } from 'i18next'
export type { UiStrings } from './ui.en.ts'

/** The library's strings per language. Languages without an entry fall back to English. */
const uiStrings: Readonly<Record<string, UiStrings>> = { en: uiEn }

export interface CreateI18nOptions {
  /** The languages the app supports, such as `['en', 'de']`. */
  languages: readonly string[]
  /** Used when the browser's language is not supported, and for missing strings. */
  fallback: string
  /** The app's own strings, in the `app` namespace, per language. Bundled, never fetched. */
  resources?: Readonly<Record<string, ResourceLanguage>> | undefined
  /** Start in this language instead of the browser's. */
  language?: string | undefined
  /**
   * Called for every missing key. The default logs an error in development. Tests should throw,
   * so a missing translation fails them (spec section 7).
   */
  onMissingKey?: ((language: string, namespace: string, key: string) => void) | undefined
}

function pickLanguage(languages: readonly string[], fallback: string): string {
  const wanted = typeof navigator === 'undefined' ? [] : navigator.languages
  for (const tag of wanted) {
    const base = tag.toLowerCase().split('-')[0]
    const match = languages.find((l) => l.toLowerCase() === tag.toLowerCase()) ?? languages.find((l) => l.toLowerCase() === base)
    if (match) return match
  }
  return fallback
}

function reportMissing(language: string, namespace: string, key: string): void {
  if (process.env.NODE_ENV !== 'production') {
    console.error(`Missing translation "${namespace}:${key}" for "${language}". Add it to the app's resources (docs/guides/i18n.md).`)
  }
}

/**
 * A new i18next instance with the library's `ui` strings and the app's `app` strings. Nothing is
 * shared between instances, and nothing is created at import time. Keeps `<html lang>` in step.
 */
export function createI18n(options: CreateI18nOptions): i18n {
  const { languages, fallback, resources = {}, onMissingKey = reportMissing } = options
  if (!languages.includes(fallback)) throw new Error(`createI18n: the fallback "${fallback}" is not in languages (${languages.join(', ')}).`)
  const language = options.language && languages.includes(options.language) ? options.language : pickLanguage(languages, fallback)

  const bundled: Record<string, ResourceLanguage> = {}
  for (const lng of languages) bundled[lng] = { ...resources[lng], ui: (uiStrings[lng] ?? uiEn) as unknown as ResourceLanguage }

  const instance = createInstance()
  instance.on('languageChanged', (lng: string) => {
    if (typeof document !== 'undefined') document.documentElement.lang = lng
  })
  void instance.init({
    lng: language,
    fallbackLng: fallback,
    supportedLngs: [...languages],
    ns: ['app', 'ui'],
    defaultNS: 'app',
    resources: bundled,
    initAsync: false,
    // React escapes text. Translations are never rendered as markup.
    interpolation: { escapeValue: false },
    saveMissing: true,
    missingKeyHandler: (lngs, ns, key) => onMissingKey(lngs[0] ?? language, ns, key),
  })
  return instance
}
