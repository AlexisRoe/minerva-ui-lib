---
type: Hook
title: App
description: "Hooks for the whole app: its language, its dark mode, its first moment and its version."
---

# App

Hooks for the whole app: its language, its dark mode, its first moment and its version. They store nothing and send nothing.

## useLanguage

For a language switcher.

**Something else?** For the texts, use `useTranslation` ([texts and languages](../guides/i18n.md)). For a date or a number, use `usePreferredLanguage`.

```tsx
import { useLanguage } from 'minerva-ui-lib/hooks/use-language'

function LanguageSwitcher() {
  const { language, options, setLanguage } = useLanguage()
  return (
    <ToggleGroup aria-label="Language" value={[language]} onValueChange={([code]) => code && setLanguage(code)}>
      {options.map(({ code, nativeName }) => (
        <ToggleGroupItem key={code} value={code} lang={code}>
          {nativeName}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
```

More than about five languages? Use `Select`. The hook works below `MinervaProviders` with its `i18n`. `<html lang>` and `<html dir>` follow by themselves.

**To remember the choice,** keep it in a [store](../guides/stores.md) and give it to `createI18n`, which ignores a language the app doesn't have:

```tsx
import { createI18n } from 'minerva-ui-lib/i18n'
import { createAppStore } from 'minerva-ui-lib/store'

interface Settings {
  language: string | undefined
}

const useSettings = createAppStore<Settings>('settings', () => ({ language: undefined }), { persist: { keys: ['language'] } })

const i18n = createI18n({ languages: ['en', 'de'], fallback: 'en', language: useSettings.getState().language })

i18n.on('languageChanged', (language) => useSettings.setState({ language }))
```

<!-- hook: use-language -->

**Returns** `LanguageChoice`: the language, the choices, and the function that switches.

**`LanguageOption`:** One language people can choose.

| Field | Type | What it does |
| --- | --- | --- |
| `code` | `string` | The code from `createI18n`, such as `de`. |
| `nativeName` | `string` | What the language calls itself, such as "Deutsch", so people find it in any language. |

**`LanguageChoice`:** What a language switcher needs.

| Field | Type | What it does |
| --- | --- | --- |
| `language` | `string` | The code of the language the app is shown in. |
| `options` | `readonly LanguageOption[]` | The languages of the app, in the order given to `createI18n`. |
| `setLanguage` | `(code: string) => Promise<void>` | Shows the app in another language. Done once its texts are there, which takes a moment if they are loaded on demand. |

<!-- /hook -->

## useSystemGround

For an app that is dark when the system is dark, without a switch of its own. Call it once, around everything.

**Something else?** An app with its own switch, or a view that is always dark, uses `useGround` ([the two grounds](../guides/grounds.md)). For a colour or a size, no hook is needed: the classes follow the ground.

```tsx
import { useSystemGround } from 'minerva-ui-lib/hooks/use-system-ground'

function App() {
  useSystemGround()
  return <main>…</main>
}
```

**Without a white flash:** a hook starts only after the JavaScript has arrived. These two lines in `index.html` make the page dark before that. They need no script, so the security headers stay as they are.

```html
<html lang="en" data-ground="system">
  <head>
    <meta name="color-scheme" content="light dark" />
```

- `data-ground="system"` gives the page the colours of the system as soon as the stylesheet is there. The hook then replaces it with `light` or `dark`.
- The `meta` line is for a page whose stylesheet doesn't arrive. The browser then shows a dark empty page instead of a white one.
- **Don't use one without the hook.** The focus ring of the dark ground, for example, needs `dark`.

The colour of the browser's own bar needs no hook either:

```html
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff" />
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0a0a0a" />
```

**With a choice of its own:** ask the system yourself, and call `useGround` instead.

```tsx
import { useGround } from 'minerva-ui-lib/app'
import { useMediaQuery } from 'minerva-ui-lib/hooks/use-media-query'

function App({ choice }: { choice: 'system' | 'light' | 'dark' }) {
  const systemIsDark = useMediaQuery('(prefers-color-scheme: dark)', false)
  useGround(choice === 'dark' || (choice === 'system' && systemIsDark) ? 'dark' : 'light')
  return <main>…</main>
}
```

<!-- hook: use-system-ground -->

**Returns** `Ground`: the ground, `light` or `dark`, for the few things CSS cannot do.

<!-- /hook -->

## useInitialLoading

For a page that fills up piece by piece and flickers. A cover stays over it until everything is there.

**Something else?** If only a part is late, use `Skeleton` in its place, so people can already read the rest. A cover is only for the first loading, never for a later one.

```tsx
import { useInitialLoading } from 'minerva-ui-lib/hooks/use-initial-loading'
import type { ReactNode } from 'react'

function FirstLoading({ ready, children }: { ready: boolean; children: ReactNode }) {
  const { phase, covering } = useInitialLoading({ ready, minimumMs: 600, fadeMs: 300 })
  return (
    <>
      <div inert={covering}>{children}</div>
      {phase !== 'gone' && (
        <div
          role="status"
          className={`fixed inset-0 z-50 grid place-items-center bg-background transition-opacity duration-300 ${covering ? '' : 'pointer-events-none opacity-0'}`}
        >
          Reading your reports…
        </div>
      )}
    </>
  )
}
```

- **Set `ready` after an error too,** and show the error. Otherwise the page stays covered for ever.
- **`inert` keeps the content out of reach** of the keyboard and of screen readers while nobody can see it.
- **`fadeMs` is the length of your fade in CSS.** Here `duration-300` and `300` belong together. With reduced motion the cover goes at once.

<!-- hook: use-initial-loading -->

| Argument | Type | Default | What it does |
| --- | --- | --- | --- |
| `options` | `InitialLoadingOptions` | required | What to wait for, and how long |

**Returns** `InitialLoading`: where the cover is, and whether the content is out of reach.

**`InitialLoadingPhase`:** Where the cover is: over the page, fading out, or gone. It only moves forward. Its type is `'covering' | 'leaving' | 'gone'`.

**`InitialLoadingOptions`:** What the cover waits for, and how it goes.

| Field | Type | Default | What it does |
| --- | --- | --- | --- |
| `ready` | `boolean` | required | Whether the page is complete. Set it after an error too, or the page stays covered. |
| `minimumMs` | `number` | `0` | The shortest time the cover stays, in milliseconds, so that it never only flashes. |
| `fadeMs` | `number` | `0` | How long your CSS fades the cover out, in milliseconds. With reduced motion there is no fade. |

**`InitialLoading`:** What to draw now.

| Field | Type | What it does |
| --- | --- | --- |
| `phase` | `'covering' \| 'leaving' \| 'gone'` | Where the cover is. Take it off the page once it is `gone`. |
| `covering` | `boolean` | Whether the content behind the cover must stay out of reach. Give it to `inert`. |

<!-- /hook -->

## useBuildInfo

For showing which build is running, for example in the footer. In an installation of their own, people can then tell support the version.

**Something else?** For the version of this library, look into `package.json`.

```tsx
import { useBuildInfo } from 'minerva-ui-lib/hooks/use-build-info'

const { version, commit, commitUrl, builtAt } = useBuildInfo()

<p>
  Version {version}, {commitUrl ? <Link href={commitUrl}>{commit}</Link> : commit}, built {builtAt}
</p>
```

Everything is `unknown` until the app asks for it in `vite.config.ts`:

```ts
import { defineMinervaConfig } from 'minerva-ui-lib/vite'

export default defineMinervaConfig({ buildInfo: { repository: 'https://github.com/example/app' } })
```

- **Everybody can read it.** The values stand in the JavaScript that every visitor downloads, whether you show them or not, and tell an attacker the exact version too. That is why it is off at first.
- **Only these four values are recorded,** nothing else from `package.json` or the environment.
- **The commit** comes from Cloudflare Workers Builds or GitHub Actions, otherwise from git on the computer that builds. The version comes from the `package.json` in the folder of the app.
- **`repository`** makes the link to the commit. It must start with `https:` and hold no user name or token. `{}` leaves the link out.
- What is missing or wrong becomes `unknown`. The build never fails over it.

<!-- hook: use-build-info -->

**Returns** `Readonly<BuildInfo>`: the build. Without the option everything is `unknown`.

**`BuildInfo`:** Which build is running.

| Field | Type | What it does |
| --- | --- | --- |
| `version` | `string` | The version from the `package.json` of the app, or `unknown`. |
| `commit` | `string` | The first seven characters of the commit, or `unknown`. |
| `commitUrl` | `string \| null` | The page of the commit, or `null` without a known commit or a repository. |
| `builtAt` | `string` | When it was built, such as `2026-12-06 20:31 UTC`, or `unknown`. |

<!-- /hook -->
