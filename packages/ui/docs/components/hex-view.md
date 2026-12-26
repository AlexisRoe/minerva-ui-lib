# HexView

## What is it for?

Shows the bytes of a file as numbers and as text, to read and not to change. The name of an attachment can lie, but its first bytes often show what it is. So people can look at them without downloading or opening the file.

It is for IT administrators who inspect a reported email. Most of them need one sentence from your backend first, such as "This is a Windows program, not a PDF". The bytes are the proof behind that sentence.

## When should I use something else?

- Raw email headers, source code or a log: `CodeEditorView`.
- One identifier or hash inside a sentence: `Code`.
- Only the name of a file: `UntrustedText`.

## How do I import it?

```tsx
import { HexView } from 'minerva-ui-lib/security'
```

## Smallest working example

```tsx
<HexView fileName={attachment.name} bytes={attachment.bytes} />
```

## Parts, props and states

<!-- props: security/hex-view -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `bytes` | `Uint8Array` | required | The bytes of the file. The first 256 are shown, and the size beside the name says so if there are more. |
| `fileName` | `string` | required | The name of the file, which is the title. It comes from an email, so hidden characters in it become visible. |
| `level` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `2` | The place of the title in the outline of the page. It looks the same at every level. |

<!-- /props -->

`HexView` passes on every other `<section>` prop, except `children`, `dangerouslySetInnerHTML` and `dir`.

- **`bytes`** has to be a `Uint8Array`. Anything else, such as a text from an API, raises an error. Shown as an empty file, it would mislead.
- **More than 256 bytes:** the first 256 are shown. Beside the name stands how much that is, such as "2.4 MB, bytes 0 to 255 shown". There is no way to the other bytes. Always give the whole file: the view takes `bytes` for all of it, and with a part the size beside the name would be wrong.
- **Width:** 16 bytes in a row. Where that does not fit there are 8, with offset and text above them.
- **Another file** starts afresh, with nothing chosen. The same bytes in a new array change nothing.

State attributes: `aria-selected` on a chosen byte, and `data-offset` on each.

### Choosing and copying

- A click chooses one byte. Shift and a click, or dragging, chooses more. With a finger it is one byte at a time. A sentence below the table names the offset, the number, and up to 16 values.
- Ctrl+C or Cmd+C copies the chosen bytes as numbers only, such as `4D 5A 90`. It never copies the file itself, or text with a working address.

## How do I adapt it?

1. Set `level` so that the title fits the outline of your page.
2. Say in your own words, above the view, what your backend found and where, such as "The first two bytes, 4D 5A, are those of a Windows program". The view marks nothing.

## What must stay as it is, and why?

- **It names no file type and gives no verdict.** Your backend does. **A file that looks harmless here is not safe because of it.**
- **Chosen bytes have no red or green.** A colour would read as a verdict.
- **Bytes stay numbers.** Only two digits and the 95 printable characters of ASCII reach the page, as text. Everything else is `·`. They never become markup, a picture or an address.
- **The file name goes through `UntrustedText`.** Hidden and right-to-left characters become visible.
- **Nothing is stored or logged.**

## Keyboard and screen reader

The table is a grid with one stop for Tab, at the byte people were at.

| Key | What it does |
| --- | --- |
| Arrow keys | One byte or one row on. After the end of a row comes the next one |
| Home, End | Start or end of the row. With Ctrl: first or last byte shown |
| Page Up, Page Down | First or last row |
| Shift and one of these | Choose more bytes |
| Ctrl+C or Cmd+C | Copy the chosen bytes |

- The byte people are at is always chosen.
- Each byte is read as number, character and offset: "4D, character M, offset 0x00000000", or "90, not printable, offset 0x00000002".
- The offsets at the side, the head and the text are hidden from screen readers, because each byte names them already.
- If several bytes are chosen, their number is announced. "Copied." is announced as well.
