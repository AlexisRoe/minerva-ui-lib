# Switch

## What is it for?

A setting that is on or off and takes effect at once, such as a connector.

## When should I use something else?

- A choice that is saved with a form: `Checkbox` (Phase 4).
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

| Prop | Type | Notes |
| --- | --- | --- |
| `checked`, `defaultChecked` | `boolean` | Controlled or uncontrolled. |
| `onCheckedChange` | `(checked, details) => void` | Save the setting here. |
| `name`, `value`, `required`, `disabled`, `readOnly` | | As on a native checkbox. |

States as data attributes: `data-checked`, `data-unchecked`, `data-disabled`, and `data-invalid` inside a `Field`.

On Paper the track is grey when off and Ink when on, with a white knob. On Midnight it is white when on, with a dark knob. The grey track is under the 3:1 WCAG asks for on a card, a provisional exception (C6).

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
