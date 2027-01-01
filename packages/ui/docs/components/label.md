---
type: Component
title: Label
description: The visible name of one control that stands outside a `Field`, such as an input in a toolbar.
---

# Label

## What is it for?

The visible name of one control that stands outside a `Field`, such as an input in a toolbar.

## When should I use something else?

- A form field with a hint or an error: `Field` with `FieldLabel`, which links everything by id for you.

## How do I import it?

```tsx
import { Label } from 'minerva-ui-lib/components/label'
```

## Smallest working example

```tsx
<Label htmlFor="team">Team name</Label>
<Input id="team" />
```

## Parts, props and states

<!-- props: components/label -->

| Prop | Type | What it does |
| --- | --- | --- |
| `htmlFor` | `string` | The id of the control it names. Leave it out when the control is inside the label. |

<!-- /props -->

Every other prop of `<label>` works too. It has no states of its own.

## How do I adapt it?

1. Link it with `htmlFor`, or put the control inside the label.
2. Place it with `className`: `className="sr-only"` hides it on screen and keeps it for screen readers.

## What must stay as it is, and why?

- Link every label to a control. Unlinked text gives the control no name.
- The label does not dim beside a disabled control, so people can still read what is switched off.

## Keyboard and screen reader

- Clicking the label focuses the control. The label is not a tab stop.
- Screen readers read the label as the control's name.
