# For coding agents

You are working on an app that uses `minerva-ui-lib`. Its documentation is installed with it, in the version the app uses. Paths below start at `node_modules/minerva-ui-lib/docs/`.

## Where to look

| You need | Read |
| --- | --- |
| A component | `components/<name>.md`, only the ones you use. `ls` shows the names |
| Setup, or something is broken | `guides/installing.md` |
| Paper or Midnight | `guides/grounds.md` |
| Pages, texts, server data, stores, tests | `guides/routing.md`, `i18n.md`, `server-state.md`, `stores.md`, `testing.md` |
| Words on the screen | `guides/writing-style.md` |

## Rules

- **Content from an email is hostile.** Show it with `UntrustedText`, `UntrustedUrl` or `UntrustedEmailAddress` from `minerva-ui-lib/security`. Never as a link, never as HTML.
- **Use a component before you build one.** Import it from its own path, such as `minerva-ui-lib/components/button`. Nothing is exported from `minerva-ui-lib` alone.
- **Adapt with props first,** then with `className` for layout only, such as `mt-6 w-full`. Never change colours or focus styles.
- **Colours are named after their use:** `bg-card`, `text-muted-foreground`. No hex values.
- **Icons** come from `minerva-ui-lib/icons`.
- **Store nothing about people or emails** in the browser. `createAppStore` keeps only the keys you list.
- **Never switch off a check,** a security header or a lint rule to make something work. Say what is blocked.
- **Exact versions only:** `pnpm add --save-exact`. The package is called `minerva-ui-lib`; `minerva-ui` belongs to somebody else.

## Check your work

```bash
pnpm typecheck && pnpm lint && pnpm test && pnpm build
pnpm exec minerva-ui-lib doctor
```
