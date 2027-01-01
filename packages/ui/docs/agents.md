---
type: Guide
title: For coding agents
description: Where a coding agent finds what it needs in an app, and the rules it follows.
---

# For coding agents
You are working on an app that uses `minerva-ui-lib`. Its documentation is installed with it, in the version the app uses. Paths below start at `node_modules/minerva-ui-lib/docs/`.

## Where to look
| You need | Read |
| --- | --- |
| To find a component or a prop | `../manifest.json`. It is large, so search it: `jq -r 'foreach .components[] as $c (0; 0; "\($c.name): \($c.purpose)")'` |
| A component | `components/<name>.md`, only the ones you use |
| A hook, such as copying, waiting or measuring | `jq -r 'foreach .hooks[] as $h (0; 0; "\($h.import): \($h.purpose)")'` on the manifest, then its page in `hooks/` |
| A component does not fit | `adapting.md`. Take the first step that solves it |
| Forms, colours, content from an email | `guides/forms.md`, `guides/tokens.md`, `guides/security.md` |
| Setup, or something is broken | `guides/installing.md` |
| Everything else | `index.md` |

## Rules
- **Content from an email is hostile.** Show it with `UntrustedText`, `UntrustedUrl` or `UntrustedEmailAddress` from `minerva-ui-lib/security`. Never as a link, never as HTML.
- **Use a component before you build one.** Import it from its own path, such as `minerva-ui-lib/components/button`. Nothing is exported from `minerva-ui-lib` alone.
- **`className` is for layout only,** such as `mt-6 w-full`. Never change colours, shadows or focus styles.
- **A new look or a missing variant is a change to the library.** Don't build it in the app. Say so, and describe the issue to open.
- **Words on the screen** come from the app's translations.
- **The look is black, white and square.** One heavy headline at the left, lines instead of grey areas, one black button. Colour only where something has a state, and always with its word. The exceptions are datasets in a chart, and the small square of a label that people colour themselves: `color` of `Badge`. How to build a screen: https://github.com/AlexisRoe/minerva-ui-lib/blob/main/docs/design/DESIGN.md
- **Colours are named after their use:** `bg-card`, `text-muted-foreground`. No hex values.
- **Icons** come from `minerva-ui-lib/icons`.
- **Store nothing about people or emails** in the browser. `createAppStore` keeps only the keys you list.
- **Never switch off a check,** a security header or a lint rule to make something work. Say what is blocked.
- **pnpm or npm?** Use the one the app uses: `package-lock.json` means npm. Then read `pnpm add` as `npm install`, `pnpm exec` as `npx`, and `pnpm <script>` as `npm run <script>`.
- **Exact versions only:** `pnpm add --save-exact`. The package is called `minerva-ui-lib`; `minerva-ui` belongs to somebody else.

## Check your work
```bash
pnpm format
pnpm typecheck && pnpm lint && pnpm test && pnpm build
pnpm exec minerva-ui-lib doctor
```
