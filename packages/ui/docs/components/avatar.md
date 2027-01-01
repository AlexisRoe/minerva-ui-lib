---
type: Component
title: Avatar
description: A small square picture of a colleague or a team, with initials or the outline of a person when there is none.
---

# Avatar

## What is it for?

A small square picture of a colleague or a team, with initials or the outline of a person when there is none.

## When should I use something else?

- The sender of a reported email: their name and address, with `UntrustedText`. A picture makes a stranger look trustworthy.

## How do I import it?

```tsx
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from 'minerva-ui-lib/components/avatar'
```

## Smallest working example

```tsx
<Avatar>
  <AvatarImage src={user.picture} alt="" />
  <AvatarFallback aria-hidden="true">AM</AvatarFallback>
</Avatar>
<span>Ada Moreno</span>
```

## Parts, props and states

<!-- props: components/avatar -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `Avatar` | `<span>` | A small square picture of a colleague or a team, with initials behind it. |
| `AvatarImage` | `<img>` | A photo, cropped to a square. Shown once it has loaded. Use `alt=""` when the name stands beside it. |
| `AvatarFallback` | `<span>` | One or two initials, shown until there is a picture, and when loading fails. Without children it shows a person. |
| `AvatarGroup` | `<div>` | Several avatars that overlap, for the people who belong to one thing. |
| `AvatarGroupCount` | `<div>` | How many more there are, such as "+3", after the last avatar. |

Props of `Avatar`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `size` | `'sm' \| 'default' \| 'lg'` | `'default'` | How big it is: `sm` 24px, `default` 32px or `lg` 40px. |

<!-- /props -->

## How do I adapt it?

1. The edges in a group take the colour of the surface behind them. On a surface of your own, set it there: `className="bg-muted [--behind:var(--muted)]"`.
2. For someone without initials, leave it empty: `<AvatarFallback />`.

## What must stay as it is, and why?

- Write the name beside it whenever there is room. Initials alone are easy to mix up.
- Pictures come from your own origin. The security policy blocks others, because loading one tells that server who is looking.
- Never load a picture whose address comes from an email. It can be a tracking pixel.
- There is no status dot. Write "Away", so that nobody has to know what a colour means.

## Keyboard and screen reader

- It takes no focus.
- With the name beside it, hide the picture and the initials (`alt=""`, `aria-hidden`), or people hear the name twice. Without a name, put it in `alt`, and in the fallback as hidden text: `<span className="sr-only">Ada Moreno</span>`.
