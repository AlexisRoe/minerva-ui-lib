---
type: Component
title: HexView
description: Shows the bytes of a file as numbers and as text, to read and not to change.
---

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

That needs the whole file in memory. With a `source` in place of `bytes`, the view asks for one page at a time, for a file of any size.

**From your backend,** which has to [answer requests for a part](../guides/security.md#the-bytes-of-an-attachment):

```tsx
import { fromUrl, HexView } from 'minerva-ui-lib/security'

const source = useMemo(() => fromUrl(`/api/attachments/${attachment.id}`, attachment.size), [attachment.id, attachment.size])

<HexView fileName={attachment.name} source={source} />
```

**From the device,** such as a file picked with `FileInput`. Nothing is sent anywhere:

```tsx
import { fromBlob, HexView } from 'minerva-ui-lib/security'

const source = useMemo(() => fromBlob(file), [file])

<HexView fileName={file.name} source={source} />
```

`useMemo` keeps the source between renders. Without it, every render opens the file again.

**To show what your backend found,** say what it means in a sentence, and mark the bytes that prove it:

```tsx
<Text>This file is named like a PDF, but it is a Windows program.</Text>
<HexView fileName={attachment.name} bytes={attachment.bytes} markedRanges={[{ offset: 0, length: 2, label: 'Signature of a Windows program' }]} />
```

## Parts, props and states

<!-- props: security/hex-view -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `fileName` | `string` | required | The name of the file, which is the title. It comes from an email, so hidden characters in it become visible. |
| `level` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `2` | The place of the title in the outline of the page. It looks the same at every level. |
| `scrollToOffset` | `number` | | An offset to show, such as the one your backend found something at. The view goes there each time the number changes, and chooses nothing. If the file has no such offset, nothing happens. |
| `markedRanges` | `readonly HexViewRange[]` | | The bytes to mark, as numbers and as text, such as the signature of the file. Each range has an `offset`, a `length` and a `label` in your own words, which stands above the table. Your backend decides which. To go there, set `scrollToOffset`. |
| `pageSize` | `number` | `256` | How many bytes a page has: a multiple of 16, from 16 to 1,024. |
| `bytes` | `Uint8Array` | | All bytes of the file, if your app has them already. Give this or `source`. |
| `source` | `ByteSource` | | Gets the bytes page by page, for a file of any size. Keep the same object between renders: another one is another file. Give this or `bytes`. |

<!-- /props -->

`HexView` passes on every other `<section>` prop, except `children`, `dangerouslySetInnerHTML` and `dir`.

- **`bytes`** has to be a `Uint8Array`. Anything else, such as a text from an API, raises an error. Shown as an empty file, it would mislead. Always give the whole file: with a part, the size beside the name would be wrong.
- **More bytes than a page:** below the table stand Previous, Next and "Go to offset". Beside the name stands what is shown, such as "2.4 MB, bytes 0 to 255 shown".
- **"Go to offset"** takes `512` or `0x200`, chooses that byte and moves the focus there. The page starts at its row. An offset that is not in the file is refused at the field.
- **Width:** 16 bytes in a row. Where that does not fit there are 8, with offset and text above them.
- **`markedRanges`** marks bytes as numbers and as text. Each range has an `offset` from the start of the file, a `length`, and a `label` in your own words, **never text from an email or a file**. The labels of the ranges on the page stand above the table, with their offsets. Ranges may overlap and go on over several pages.
- **A range that cannot be right** marks nothing: one without whole numbers, outside the file, or with a length below 1. While developing, the console names it. Of a range that is partly outside, the part inside is marked.
- **Another file** starts afresh, with nothing chosen. The same bytes in a new array change nothing, but another `source` object is always another file.

`source` is a `ByteSource`:

| Field | Type | What it does |
| --- | --- | --- |
| `size` | `number`, optional | How many bytes the file has. Without it, the file ends with the first answer that is not full |
| `read` | `(offset, length, signal) => Promise<Uint8Array>` | Gives `length` bytes from `offset` on. Pass `signal` on, so that the request is cancelled when people go on |

- **You rarely write one yourself:** `fromUrl` and `fromBlob` make one.
- **Keep the same object between renders,** with `useMemo` or outside the component. A new one each time loads the page again each time.
- **What is requested:** only the page in view. The last eight pages stay in memory, so going back asks for nothing. A late answer never shows.
- **While a page loads,** the rows stay and are empty.
- **If `read` fails,** the view says "These bytes could not be loaded." and offers "Try again". It does not show or log the error. Log it in `read` if you need it, without the address of the file.
- **An answer of the wrong length** is refused: one that is too long, and with a known `size` also one that is too short.
- **A request that never ends** loads forever. Give it a time limit in your own `read`.

### fromUrl(url, size)

| Argument | Type | What it does |
| --- | --- | --- |
| `url` | `string` | The address of the file in your app: a path such as `/api/attachments/42`, or the full address. Use a number or an id, not the name of the file |
| `size` | `number`, optional | How many bytes the file has. People then see the size, and a file of another size is refused |

- **Your own app only.** Another host or port, `//host`, a name and password, or anything but a path or a web address raises an error. So does `api/files` without the first slash. A redirect is not followed.
- **Never the whole file.** If the server ignores the request for a part, `fromUrl` hangs up before it reads the content.
- **Only the bytes asked for.** Another part, too many or too few bytes, compressed bytes and several parts in one answer are refused.
- **Nothing stays in the browser.** It asks with `cache: 'no-store'`.
- **It gives up after 30 seconds.** People can try again.
- **If the size of the file changes,** later answers are refused, so that two versions never mix. Make a new source for the new version.

`HexView` tells people only that the bytes could not be loaded. To react to the reason, such as 401 after the session has ended, look at `status` of the error. The error never names the address:

```tsx
import { type ByteSource, fromUrl } from 'minerva-ui-lib/security'

const source = useMemo(() => {
  const file = fromUrl(`/api/attachments/${attachment.id}`, attachment.size)
  const read: ByteSource['read'] = (offset, length, signal) =>
    file.read(offset, length, signal).catch((error) => {
      if (error.status === 401) signIn()
      throw error
    })
  return { ...file, read }
}, [attachment.id, attachment.size])
```

### fromBlob(file)

Takes a `File` or another `Blob`. It reads only the page in view from the device, so the file may be larger than the memory.

State attributes: `aria-selected` on a chosen byte, `data-marked` on a marked one, and `data-offset` on each.

### Choosing and copying

- A click chooses one byte. Shift and a click, or dragging, chooses more. With a finger it is one byte at a time. A sentence below the table names the offset, the number, and up to 16 values.
- Ctrl+C or Cmd+C copies the chosen bytes as numbers only, such as `4D 5A 90`. It never copies the file itself, or text with a working address.

## How do I adapt it?

1. Set `level` so that the title fits the outline of your page.
2. Say in your own words, above the view, what your backend found, such as "This is a Windows program, not a PDF".
3. Mark the bytes that prove it with `markedRanges`. Your backend says where they are, and you say what they are, in a few words such as "File signature".
4. Set `scrollToOffset` to show that place. Marks alone never move the view, and neither of the two chooses a byte.
5. Leave `pageSize` at 256 if you can. On a phone, a page of 256 bytes is already about three windows high.

## What must stay as it is, and why?

- **It names no file type and gives no verdict.** Your backend does. **A file that looks harmless here is not safe because of it.**
- **Chosen and marked bytes have no red or green.** A colour would read as a verdict. Marked bytes have a neutral ground and a line below them, which stays in a contrast theme and on paper.
- **On a phone the sentence about the chosen bytes stays at the bottom of the window** while the table is in view. It stands above an open `ActionBar` and a `BottomNav`, and never covers the byte with the focus.
- **Bytes stay numbers.** Only two digits and the 95 printable characters of ASCII reach the page, as text. Everything else is `·`. They never become markup, a picture or an address.
- **The file name goes through `UntrustedText`.** Hidden and right-to-left characters become visible.
- **Nothing is stored or logged.** Pages stay in memory only while the view is there.

## Keyboard and screen reader

The table is a grid with one stop for Tab, at the byte people were at. After it come the field and the buttons.

| Key | What it does |
| --- | --- |
| Arrow keys | One byte or one row on. After the end of a row comes the next one |
| Home, End | Start or end of the row. With Ctrl: first or last byte shown |
| Page Up, Page Down | The page before or after, at the same place in it. Without one: first or last row |
| Shift and one of these | Choose more bytes, inside the page |
| Ctrl+C or Cmd+C | Copy the chosen bytes |

- The byte people are at is always chosen.
- Each byte is read as number, character and offset: "4D, character M, offset 0x00000000", or "90, not printable, offset 0x00000002".
- The offsets at the side, the head and the text are hidden from screen readers, because each byte names them already.
- A marked byte has its labels at the end: "4D, character M, offset 0x00000000, File signature".
- The new range is announced after a page change, and so is an error.
- The focus stays at its place while a page loads. If the page fails, it goes from the table to "Try again", and back afterwards. Previous and Next keep it on the first and last page, where they are switched off.
- If several bytes are chosen, their number is announced. "Copied." is announced as well.
