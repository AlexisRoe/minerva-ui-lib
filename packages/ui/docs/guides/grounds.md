---
type: Guide
title: The two grounds
description: Light or dark?
---

# The two grounds

A ground is the background a view stands on, with every colour that belongs to it. There are two, `light` and `dark`.

| Ground | `data-ground` | Looks like |
| --- | --- | --- |
| **Light** (default) | `light` | Black on white |
| **Dark** | `dark` | White on black |

Every component works on both. Neither has a meaning: follow what the person or their system prefers, not what the page shows.

## How to use it

Set `data-ground="light"` on `<html>`. To change it, ask for the other ground:

```tsx
import { useGround } from 'minerva-ui-lib/app'

function App({ dark }: { dark: boolean }) {
  useGround(dark ? 'dark' : 'light')
  return <main>…</main>
}
```

When the part that asked leaves the screen, the ground before it comes back.

**To follow the system,** call `useSystemGround()` instead, and set `data-ground="system"` on `<html>`. [The page of the hook](../hooks/app.md) shows the two lines that keep a dark page from starting with a white flash.

## Rules

- **One ground for a whole view.** Call `useGround` once.
- **A website may reverse one band or one card,** to set it apart: `<Section data-ground="dark" className="bg-background text-foreground">`. An application never does.
- **Components follow by themselves.** The same `<Button>` is black in the light mode and white in the dark. You write no other code.
- **In your own markup use classes named after a use,** such as `bg-card` and `text-muted-foreground`. A class named after a colour, such as `bg-paper`, stays the same on both grounds.
