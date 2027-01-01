---
type: Component
title: Switch
description: A setting that is on or off and takes effect at once, such as a connector.
---

# Switch

## What is it for?

A setting that is on or off and takes effect at once, such as a connector.

## When should I use something else?

- A choice that is saved with a form: `Checkbox`.
- An action: `Button`.

## How do I import it?

```tsx
import { Switch } from 'minerva-ui-lib/components/switch'
```

## Smallest working example

Write the state beside it. Hide those words from screen readers, which already announce it:

```tsx
<Field>
  <FieldLabel>Outlook add-on</FieldLabel>
  <span aria-hidden="true">{on ? 'On' : 'Off'}</span>
  <Switch checked={on} onCheckedChange={setOn} />
</Field>
```

## Parts, props and states

<!-- props: components/switch -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `checked` | `boolean` | | Whether it is on, when your app decides. Needs `onCheckedChange`. |
| `defaultChecked` | `boolean` | `false` | Whether it is on at first, when the switch keeps track itself. |
| `onCheckedChange` | `(checked: boolean, eventDetails: ChangeEventDetails) => void` | | Called with the new state when people switch it. Save the setting here. |
| `name` | `string` | | Names the choice when the form is sent. Inside a `Field`, set it there. |
| `value` | `string` | `'on'` | What the form sends when it is on. |
| `required` | `boolean` | `false` | The form cannot be sent while it is off. |
| `disabled` | `boolean` | `false` | Switches the control off. Write the reason beside it. |
| `readOnly` | `boolean` | `false` | People can read the state, but not change it. |

<!-- /props -->

States as data attributes: `data-checked`, `data-unchecked`, `data-disabled`, and `data-invalid` inside a `Field`.

In the light mode the track is grey when off and black when on, with a white knob. In the dark it is white when on, with a dark knob.

## How do I adapt it?

1. Lay out the label, the state and the switch with `className` on a parent.
2. Add a `FieldDescription` for the consequence, or for the reason it is disabled.

## What must stay as it is, and why?

- Always a written state. The knob and the colour alone are easy to misread.
- The label names the setting and stays the same: "Outlook add-on", not "Turn on the add-on".
- If saving fails, set `checked` back and say why.

## Keyboard and screen reader

- Tab moves to the switch, Space or Enter changes it. Clicking the label changes it too.
- Screen readers say the label, "switch", and on or off.
- The target is 44 pixels high on touch screens.
- In a contrast theme, "on" has the highlight colour of the theme, and the thumb stays visible.
