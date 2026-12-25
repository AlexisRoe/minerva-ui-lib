---
name: minerva-ui-lib
description: Build or change the interface of an app that uses minerva-ui-lib. Use for React components, forms, dialogs, tables, pages, colours or texts in such an app, and always when it shows content from an email.
---

# minerva-ui-lib

The documentation is installed with the package and fits the installed version. Read only the pages the task needs, in `node_modules/minerva-ui-lib/`.

## Steps

1. Read `docs/agents.md`: the rules, and where everything is. They come first.
2. Find components in `manifest.json`. It is large, so search it instead of reading it:

   ```bash
   jq -r '.components[] | "\(.name): \(.purpose)"' node_modules/minerva-ui-lib/manifest.json
   ```

3. Read `docs/components/<name>.md` of each component you use. It has a working example, and says when to take another one.
4. Something does not fit? Follow `docs/adapting.md`, and take the first step that solves it.
5. Check your work with the commands at the end of `docs/agents.md`.

## Imports

| You need | Import from |
| --- | --- |
| A base component | `minerva-ui-lib/components/<name>`, such as `components/button` |
| A part made for Minerva | `minerva-ui-lib/minerva/<name>`, such as `minerva/email-summary-card` |
| A React hook | `minerva-ui-lib/hooks/<name>`, such as `hooks/use-debounce` |
| Content from an email, safe links | `minerva-ui-lib/security` |
| Icons, the logo | `minerva-ui-lib/icons`, `minerva-ui-lib/brand` |
| Providers, the ground of a view | `minerva-ui-lib/app` |
| Routes, texts, server data, stores | `minerva-ui-lib/router`, `/i18n`, `/query`, `/store` |

## Common tasks

| Task | Read |
| --- | --- |
| A form with errors | `docs/guides/forms.md` |
| Undo after an action | `docs/components/toast.md` |
| A question before something final | `docs/components/dialog.md` |
| Showing an email | `docs/guides/security.md`, `docs/components/email-summary-card.md` |
| The app calls an API | `docs/guides/server-state.md`, `docs/guides/deployment-headers.md` |
| The app runs on Cloudflare | `docs/guides/cloudflare.md` |
| A different look, or a missing variant | `docs/adapting.md`, step 6. Not a change in the app |
