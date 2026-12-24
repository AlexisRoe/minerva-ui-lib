import { type BackendModule, createInstance, type i18n, type ResourceLanguage } from 'i18next'
import { uiDe } from './ui.de.ts'
import { type UiStrings, uiEn } from './ui.en.ts'
import { uiEs } from './ui.es.ts'

export type { i18n as I18n } from 'i18next'
export type { UiStrings } from './ui.en.ts'

/** The library's strings per language. Languages without an entry fall back to English. */
const uiStrings: Readonly<Record<string, UiStrings>> = { en: uiEn, de: uiDe, es: uiEs }

/** Loads one language's strings when it is first needed: `() => import('./de.ts')`. */
export type LanguageLoader = () => Promise<ResourceLanguage | { default: ResourceLanguage }>

/** The app's languages and texts. */
export interface CreateI18nOptions {
  /** The languages the app supports, such as `['en', 'de']`. */
  languages: readonly string[]
  /** Used when the browser's language is not supported, and for missing strings. */
  fallback: string
  /**
   * The app's own strings per language, in the `app` namespace: `{ en: { app: { … } } }`. Give a
   * function that imports them to load a language only when it is used. Bundle the fallback. Both
   * come from the app's own build, never from another origin.
   */
  resources?: Readonly<Record<string, ResourceLanguage | LanguageLoader>> | undefined
  /** Start in this language instead of the browser's. */
  language?: string | undefined
  /**
   * Called for every missing key. The default logs an error in development. Tests should throw,
   * so a missing translation fails them.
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

/** Reads the languages given as a function. Each is imported once, however many namespaces it has. */
function lazyBackend(loaders: ReadonlyMap<string, LanguageLoader>): BackendModule {
  const loading = new Map<string, Promise<ResourceLanguage>>()
  const load = (language: string, loader: LanguageLoader): Promise<ResourceLanguage> => {
    const started =
      loading.get(language) ??
      loader().then((loaded) => ('default' in loaded && typeof loaded.default === 'object' ? loaded.default : loaded) as ResourceLanguage)
    loading.set(language, started)
    return started
  }
  return {
    type: 'backend',
    init: () => undefined,
    read(language, namespace, callback) {
      const loader = loaders.get(language)
      if (!loader) {
        callback(null, {})
        return
      }
      load(language, loader).then(
        (strings) => callback(null, strings[namespace] ?? {}),
        (error: unknown) => {
          // A failed import may work the next time the language is chosen.
          loading.delete(language)
          if (process.env.NODE_ENV !== 'production') console.error(`The strings for "${language}" could not be loaded.`, error)
          callback(error instanceof Error ? error : new Error(String(error)), false)
        },
      )
    },
  }
}

/**
 * A new i18next instance with the library's `ui` strings and the app's `app` strings. Nothing is
 * shared between instances, and nothing is created at import time. Keeps `<html lang>` in step.
 * @param options - the languages, the fallback and the app's texts
 */
export function createI18n(options: CreateI18nOptions): i18n {
  const { languages, fallback, resources = {}, onMissingKey = reportMissing } = options
  if (!languages.includes(fallback)) throw new Error(`createI18n: the fallback "${fallback}" is not in languages (${languages.join(', ')}).`)
  const language = options.language && languages.includes(options.language) ? options.language : pickLanguage(languages, fallback)

  const bundled: Record<string, ResourceLanguage> = {}
  const loaders = new Map<string, LanguageLoader>()
  for (const lng of languages) {
    const strings = resources[lng]
    if (typeof strings === 'function') loaders.set(lng, strings)
    bundled[lng] = { ...(typeof strings === 'function' ? {} : strings), ui: (uiStrings[lng] ?? uiEn) as unknown as ResourceLanguage }
  }

  const instance = createInstance()
  if (loaders.size > 0) instance.use(lazyBackend(loaders))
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
    partialBundledLanguages: loaders.size > 0,
    initAsync: false,
    // React escapes text. Translations are never rendered as markup.
    interpolation: { escapeValue: false },
    saveMissing: true,
    missingKeyHandler: (lngs, ns, key) => onMissingKey(lngs[0] ?? language, ns, key),
  })
  return instance
}
