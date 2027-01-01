---
type: Component
title: DropZone
description: A large, visible place to drop a file, with one way to choose it without dragging.
---

# DropZone

## What is it for?

A large, visible place to drop a file, with one way to choose it without dragging. It works in two ways:

- **With a `FileInput` inside, for web apps.** A file dropped anywhere on the area lands in the `FileInput`, as if somebody had picked it there.
- **With a button inside, for desktop apps** whose interface must not touch the file. The button calls your app, and a drop is only stopped, so that the window does not open the file.

## When should I use something else?

- A file is one field among many: `FileInput` alone.
- People write or paste text: `Textarea`.

## How do I import it?

```tsx
import { DropZone } from 'minerva-ui-lib/components/drop-zone'
```

## Smallest working example

In a web app:

```tsx
<DropZone title="Drop an email here" hint="One .eml or .msg file.">
  <Field name="email">
    <FieldLabel>Email file</FieldLabel>
    <FileInput accept=".eml,.msg" onChange={(event) => setFile(event.target.files?.[0])} />
  </Field>
</DropZone>
```

In a desktop app. `chooseFile` asks the trusted part of the app to open its window for files:

```tsx
<DropZone title="Drop an email here" hint="One .eml or .msg file." busy={busy}>
  <Button disabled={busy} onClick={chooseFile}>
    Choose a file
  </Button>
</DropZone>
```

## Parts, props and states

<!-- props: components/drop-zone -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `string` | required | What to do here, such as "Drop an email here". It also names the group for screen readers. |
| `level` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `2` | The place of the title in the outline of the page. It looks the same at every level. |
| `hint` | `ReactNode` | | Which files fit, and what happens to them. Also the place for the reason while it is switched off. |
| `busy` | `boolean` | `false` | The app works on a file. Drops are ignored, and a `FileInput` inside is off. Switch off your own button yourself. |
| `disabled` | `boolean` | `false` | Nobody can choose a file now. Works like `busy`. Write the reason in `hint`. |
| `children` | `ReactNode` | required | One way to choose a file: a `FileInput` with its `Field`, or a `Button` that opens the window of your desktop app. |

<!-- /props -->

Every other prop of `<div>` works too.

States: `data-over` while files are over the area, `data-disabled`, and `aria-busy`.

## How do I adapt it?

1. **Which files fit:** set `accept` and `multiple` on the `FileInput`, and say the same in `hint`. Name the ending too, such as `message/rfc822,.eml`. Many computers don't know the type of an email, and a file without a type fits only by its ending.
2. **While your app works on the file:** set `busy`. Drops are ignored, and a `FileInput` inside is off. Your own button stays yours: set `disabled` on it as well, as in the example. Say in `hint` what is going on.
3. **Switched off:** set `disabled`, and write the reason in `hint`. Your own button needs `disabled` too.
4. **The title is a heading.** Set `level` so that it fits the outline of the page.

## What must stay as it is, and why?

- **One way to choose a file inside.** Dragging is never the only way: it does not work by keyboard, and hardly on a phone. If there are two file inputs, the first one gets the files.
- **A new drop takes the place of the files before,** as picking again does. A file that does not fit is refused with words. If no file fits, or a second one comes without `multiple`, or a folder, the files from before stay.
- **`accept` is only a hint.** It compares the name and the type, and both may lie. Check the type and the size on the server, or in the trusted part of your desktop app.
- **A dropped file is untrusted.** Show its name with `UntrustedText`, and never render its content as markup. DropZone itself reads names and types only, and sends nothing.
- **The area only protects itself.** A file dropped beside it still opens in the browser. In a desktop app, switch that off for the whole window.
- **In a desktop app that receives drops outside the page,** such as Tauri, the page may not hear of a drag at all. Then the area is not highlighted.

## Keyboard and screen reader

- The area is no stop for the Tab key. Tab goes to the `FileInput` or the button in it, and Enter or Space opens the window for files.
- Screen readers say the title as the name of the group, and the hint as its description.
- Why a file was refused stands below, and is read aloud.
- The edge turns from dashed to solid while files are over the area, so the highlight is more than a colour.
