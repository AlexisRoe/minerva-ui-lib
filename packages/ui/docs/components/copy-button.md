---
type: Component
title: CopyButton
description: Copying a key, a record or a result, so that people can use it in another program.
sources:
  - id: office-clipboard
    resource: https://github.com/OfficeDev/office-js/issues/1991
    title: "office-js, issue 1991: no copying in Outlook on the web"
  - id: office-permissions
    resource: https://learn.microsoft.com/javascript/api/office/office.devicepermissiontype
    title: "Microsoft: Office.DevicePermissionType"
---

# CopyButton

## What is it for?

Copying a key, a record or a result, so that people can use it in another program. It says beside the button whether it worked, also to screen readers.

## When should I use something else?

- An address from an email: `UntrustedUrl`. It copies a form that does not open as a link.
- Saving a file: `useDownload`.
- Another control, such as a menu item: the hook `useCopyToClipboard`.

## How do I import it?

```tsx
import { CopyButton } from 'minerva-ui-lib/components/copy-button'
```

## Smallest working example

```tsx
<CopyButton value={key}>Copy key</CopyButton>
```

## Parts, props and states

<!-- props: components/copy-button -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `iconOnly` | `boolean` | `false` | Shows only the icon, where the value stands right beside it. Then `aria-label` is required. |
| `value` | `string \| (() => string)` | required | The text to copy, exactly as given. A function is asked when somebody presses, for a text that is costly to put together. Never an address from an email: `UntrustedUrl` copies that safely. |
| `onCopied` | `() => void` | | Called each time the text was copied. Not needed for the message, which appears by itself. |
| `variant` | `'primary' \| 'secondary' \| 'ghost' \| 'destructive'` | `'secondary'` | How much the button stands out, as in `Button`. With `iconOnly` it is `ghost`, unless you say otherwise. |
| `className` | `string` | | Layout only, such as `mt-4`. Goes to the box around the button and its message. |
| `children` | `ReactNode` | | Says what is copied, in words of your own: "Copy key". Never text from outside. |
| `aria-labelledby` | `string` | | The ids of the texts that name the button, instead of `children`. Not with `iconOnly`. |
| `aria-label` | `string` | | Says what is copied, such as "Copy case number". Required with `iconOnly`. |
| `disabled` | `boolean` | `false` | Switches the button off. Write the reason beside it. |
| `render` | element or function | | Renders another element with the button's styles and behaviour. Not for links: they would be announced as buttons. |

<!-- /props -->

Every other `Button` prop works too, and goes to the button, as `ref` does. If your `onClick` calls `event.preventDefault()`, nothing is copied.

| What happened | What it says | How long |
| --- | --- | --- |
| Copied | "Copied." | 5 seconds |
| The browser refused, or your function failed | "Not copied. Select the text and copy it." | Until the next try |

The button keeps its name and its size. The room for the message is there from the start, so nothing moves when it appears. On a narrow screen the message breaks into several lines beside the button.

## How do I adapt it?

1. Below several lines: put it into `action` of `CodeBlock`.
2. Right beside a short value: only the icon, with a name.

   ```tsx
   <CopyButton iconOnly aria-label="Copy case number" value={caseNumber} />
   ```

3. A text that is put together from many parts: give a function, `value={() => lines.join('\n')}`. It is asked when somebody presses. It must return the text at once, because browsers allow copying only right after a press.

## What must stay as it is, and why?

- **Show the text on the page too.** A browser may refuse to copy: without permission, or when your page is embedded in another one that does not allow it. People then select the text and copy it by hand. If they can't see it, they are stuck.
- **Expect a refusal in an Outlook add-in.** In Outlook on the web your page runs inside another one, which [did not allow copying](https://github.com/OfficeDev/office-js/issues/1991) when we last looked.[^office-clipboard] An add-in [can ask for](https://learn.microsoft.com/javascript/api/office/office.devicepermissiontype) the camera, the microphone and the place, but not for this.[^office-permissions] People then see the message, so the text beside it matters even more.
- **Never copy an address from an email with it.** The address would work again wherever people paste it.
- Name what is copied in your own words: "Copy key", not "Copy" and not the text itself. Never put text from outside into the name.
- The text is copied exactly as given, hidden characters included. It is never stored or logged.
- Don't add a toast. The message is already there, and a toast would say it twice.

## Keyboard and screen reader

- Tab reaches the button. Enter and Space copy, and the button keeps the focus.
- The message is read from a status region, again after each press.
- On paper the button and its message are left out.

[^office-clipboard]: office-js, issue 1991: no copying in Outlook on the web
[^office-permissions]: Microsoft: Office.DevicePermissionType
