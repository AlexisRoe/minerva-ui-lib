---
type: Component
title: TopicTile
description: "A tile that opens a training topic: an icon over a short name."
---

# TopicTile

## What is it for?

A tile that opens a training topic: an icon over a short name.

## When should I use something else?

- A topic with a description or a preview: `FeatureCard`.
- One link in a sentence: `Link`.

## How do I import it?

```tsx
import { TopicTile, TopicTileIcon, TopicTileTitle } from 'minerva-ui-lib/minerva/topic-tile'
import { KeyRoundIcon } from 'minerva-ui-lib/icons'
```

## Smallest working example

```tsx
<TopicTile href="/topics/passwords">
  <TopicTileIcon>
    <KeyRoundIcon size={20} />
  </TopicTileIcon>
  <TopicTileTitle>Passwords</TopicTileTitle>
</TopicTile>
```

## Parts, props and states

<!-- props: minerva/topic-tile -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `TopicTile` | `<a>` | Opens a training topic. The whole tile is the link, and the target is checked, as in `Link`. |
| `TopicTileIcon` | `<span>` | Holds one icon of 20px. It is decoration, so screen readers skip it. |
| `TopicTileTitle` | `<span>` | The name of the topic, and of the link, in one to three words. |

Props of `TopicTile`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `href` | `string` | required | Where the link leads: a path of your app such as `/reports`, a part of the same page such as `#findings`, a `mailto:` address, or an `https:` URL. Anything else is shown as text. |
| `rel` | `string` | | Your own value is kept. Links to other origins also get `noopener noreferrer`. |
| `render` | `ReactElement \| ((props: ComponentProps<'a'>) => ReactElement)` | | Renders another element with the checked `href`, such as your router's link. Never set `href` on that element. |

<!-- /props -->

## How do I adapt it?

1. Put tiles in a grid inside a list, with 24px between them: `<ul className="grid grid-cols-2 gap-6 sm:grid-cols-3">`.
2. With React Router, pass its link to `render`, as in `Link`.
3. For a topic that is done, write it: "Passwords, done". Don't change the colour.

## What must stay as it is, and why?

- The whole tile is one link. Don't put a second link or a button in it.
- Name the topic, not the person's result. Minerva never shows a failure score.

## Keyboard and screen reader

- Tab goes from tile to tile. Enter opens the topic.
- Screen readers read the title only.
