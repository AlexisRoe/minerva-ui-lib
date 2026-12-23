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

| Part | Renders | Notes |
| --- | --- | --- |
| `TopicTile` | `<a>` | Takes the props of `Link`: `href` is checked, `render` takes your router's link. |
| `TopicTileIcon` | `<span>` | Holds one icon, 20px. Hidden from screen readers. |
| `TopicTileTitle` | `<span>` | The name of the topic, and of the link. |

## How do I adapt it?

1. Put tiles in a grid inside a list, with 24px between them: `<ul className="grid grid-cols-2 gap-6 sm:grid-cols-3">`.
2. For a topic that is done, write it: "Passwords, done". Don't change the colour.

## What must stay as it is, and why?

- The whole tile is one link. Don't put a second link or a button in it.
- Name the topic, not the person's result. Minerva never shows a failure score.

## Keyboard and screen reader

- Tab goes from tile to tile. Enter opens the topic.
- Screen readers read the title only.
