---
type: Guide
title: Adapting components
description: A component does not quite fit. What now?
---

# Adapting components

A component does not quite fit? Take the first step that solves it. Each later step costs more to look after.

| Step | Do | Example |
| --- | --- | --- |
| 1. Configure | Use a prop or a variant that exists | `variant="secondary"` |
| 2. Place | Use `className`, for layout only | `className="mt-6 w-full"` |
| 3. Compose | Combine parts, leave parts out, or use `render` | A dialog without a footer |
| 4. Wrap | Build your own component from library parts, in `src/components/` | `ReleaseEmailDialog` |
| 5. Build | No part fits: a new component from tokens and Base UI, in `src/components/custom/`, and an issue | A timeline |
| 6. Change the library | A second app needs it, or the library is wrong: an issue there | A new variant |

## 1. Configure

Look at "Parts, props and states" on the component's page first. Often the variant exists.

## 2. Place

`className` decides where a component stands and how much room it takes: margin, width, grid, flex, hiding at a size. It does not change how the component looks.

```tsx
<Button className="mt-6 w-full sm:w-auto">Report email</Button>
```

## 3. Compose

Parts are separate so that you can leave them out or put something between them. `render` gives the behaviour of one component to another:

```tsx
<DialogClose render={<Button variant="secondary" />}>Keep in quarantine</DialogClose>
```

## 4. Wrap

You write the same combination a second time? Give it a name. The wrapper takes data and says what happened. It adds no colours of its own.

```tsx
// src/components/release-email-dialog.tsx
import { Button } from 'minerva-ui-lib/components/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from 'minerva-ui-lib/components/dialog'
import type { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'

export interface ReleaseEmailDialogProps {
  /** How many people get the email back. */
  inboxes: number
  onRelease: () => void
}

export function ReleaseEmailDialog({ inboxes, onRelease }: ReleaseEmailDialogProps): ReactElement {
  const { t } = useTranslation()
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="secondary" />}>{t('release.action')}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('release.title')}</DialogTitle>
          <DialogDescription>{t('release.consequence', { count: inboxes })}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>{t('release.keep')}</DialogClose>
          <DialogClose render={<Button />} onClick={onRelease}>
            {t('release.action')}
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
```

## 5. Build

Only when no combination of parts does it.

1. Create it in `src/components/custom/`. Only there does the lint preset allow `@base-ui/react`. Add that package to your app: `pnpm add --save-exact @base-ui/react`, in the version `minerva-ui-lib` uses.
2. Use [tokens](guides/tokens.md) for every colour, size and shadow.
3. Make it work with the keyboard, keep the focus ring, and test it.
4. Open an issue at the library, so that others learn about it: https://github.com/AlexisRoe/minerva-ui-lib/issues

## 6. Change the library

Open an issue when a second app needs the same thing, when a component has a mistake, or when it lacks a variant that belongs to the design. **Don't build a workaround in the app:** it stays there after the library is fixed. Say what people need to do, not only which prop is missing. Until the change is released, take the closest thing that exists.

This also holds for a new look of an existing component, however small. That is a decision about the design, so it is made once, for all apps.

## Never

| Don't | Because |
| --- | --- |
| Hex values, or classes such as `text-[#c00]` | They don't follow the ground, and nobody checked their contrast |
| Change colours, borders or shadows with `className` | The next version of the library changes what is below, and yours stays |
| Override focus styles | People who use the keyboard lose their place |
| Copy files out of `node_modules` | A copy gets no security fixes |
| Import paths that are not in the documentation | They change without notice |
| Open up `UntrustedText`, `UntrustedUrl`, `UntrustedEmailAddress` or `SafeLink`, or rebuild them | They are closed on purpose. A gap in them lets an attacker's text act as part of the app |
