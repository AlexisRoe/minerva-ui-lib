---
type: Spec
title: "Spec 0004: Show the bytes of a file"
description: A component that shows the bytes of a file as numbers and as text, to read only.
sources:
  - id: aria-grid
    resource: https://www.w3.org/WAI/ARIA/apg/patterns/grid/
    title: "W3C: ARIA guide for grids"
  - id: rfc-9110
    resource: https://www.rfc-editor.org/rfc/rfc9110.html#section-14.2
    title: "RFC 9110, section 14.2: Range"
---

# Spec 0004: Show the bytes of a file

| | |
| --- | --- |
| **Status** | Approved. All three parts are built (section 10) |
| **Owner** | AlexisRoe |
| **Created / updated** | 2026-12-26 / 2027-01-01 |
| **Capability** | Inspect |
| **Related** | [#113](https://github.com/AlexisRoe/minerva-ui-lib/issues/113) with the [accepted plan](https://github.com/AlexisRoe/minerva-ui-lib/issues/113#issuecomment-8088422772), ADR [0026](../adr/0026-frontend-renders-backend-judges.md), [0046](../adr/0046-contrast-themes-and-print.md), [0052](../adr/0052-only-the-lines-in-view.md), [threat model](../security/threat-model.md) TM20 |

## 1. Summary

`HexView` shows the bytes of a file as numbers and as text, to read only. IT administrators use it to look at the attachment of a reported email without downloading or opening it. It is part of version 1.0.0.

## 2. Problem

The name of an attachment can lie. Its first bytes often show what it is: a file called `invoice.pdf` that starts with `4D 5A` is a Windows program. Today people download the file to check that, which is exactly what they should not do.

Most administrators need one sentence from the backend, such as "This is a Windows program, not a PDF". The bytes are the proof behind that sentence. Going on to other pages is for the few who want to look further, and who would otherwise download the file.

## 3. Feature check

| Question | Answer and reason |
| --- | --- |
| Does it clearly improve one of the five capabilities? | Yes, Inspect: it removes a reason to download malware |
| Can an IT administrator or employee use it without security expertise? | Yes, beside the backend's sentence. Employees never need it |
| Are its security risks understood, and does it collect only the data it needs? | Yes, see section 7. It collects nothing |
| Does it work in a self-hosted installation? | Yes. Bytes come only from the app and its own backend |
| Can the other Minerva applications use its data or results? | Yes, it is part of the shared library |

## 4. Goals and non-goals

**Goals**

- Look at the start of a file, and at any other place in it, whatever its size
- Use it with the keyboard and a screen reader, at 320px, in a contrast theme and on paper

**Non-goals**

- Changing bytes, searching for them, or recognising the file type
- Downloading, and showing bytes as a picture or as decoded text
- A running stream. It shows the same bytes in a second way, cannot jump to a place, and brings its own errors

## 5. Requirements

The numbers are those of the ticket. R10 to R12 came with the plan.

| ID | Priority | Requirement | How it is proven | Part |
| --- | --- | --- | --- | --- |
| R1 | Must | A 1 GB file opens at once, and only the page in view is requested | Test that counts the bytes asked for | 2 |
| R2 | Dropped | Streams | Decision 1 | |
| R3 | Must | Going on quickly never shows the bytes of an earlier page | Test with answers in the wrong order | 2 |
| R4 | Must | Offsets are right beyond 4 GB. "Go to offset" refuses what is not in the file | Unit tests | 1: offsets. 2: "Go to offset" |
| R5 | Must | One stop for Tab, and all keys of section 6 | Test with real keys in a browser | 1, and 2 for the keys that change the page |
| R6 | Must | A screen reader gets value, character and offset | Story test, and listening once with VoiceOver and NVDA | 1 |
| R7 | Must | Bytes and file name are never markup | Test with HTML in both | 1 |
| R8 | Must | The recipe "Add a component" is followed | `pnpm verify`, pictures at 320px and 1280px, light and dark | 1 |
| R9 | Must | It works in a contrast theme and on paper | Browser tests for both | 1 |
| R10 | Must | Copying gives numbers only | Browser test in Chromium and WebKit | 1 |
| R11 | Must | `fromUrl` refuses a whole file, another address and a redirect, and asks for no caching | Tests with a test server | 3 |
| R12 | Must | Empty file, failed page, short answer and too long answer each have a clear state | Story for each | 1: empty file. 2: the others |

## 6. Solution

A white box with black edges, numbers in Roboto Mono: the offset at the left, 16 bytes in two groups of eight, the same bytes as text at the right. Where that does not fit, 8 bytes in a row with offset and text above them, so that nothing scrolls sideways at 320px and each byte is at least 24 by 24px.

- **Chosen bytes** are reversed on both sides, and a sentence below the table names offset, number and values.
- **Bytes with the value `00`** are grey.
- **On a phone** the sentence stays at the bottom of the window while the table is in view, because the table is about 2,000px high there. It lies inside the box, between the table and the page buttons, so it never covers those. It stands above an open `ActionBar` and a `BottomNav`, and the page scrolls if it would cover the byte with the focus.
- **Marked bytes** have a neutral ground and a line below them, on both sides, as the marked lines in `CodeEditorView`. The line needs no colour, so it stays in a contrast theme and on paper. A byte that is marked and chosen is reversed and keeps its line. The app says which bytes to mark and what they are, in `markedRanges`. The view still names no file type and judges nothing ([ADR 0026](../adr/0026-frontend-renders-backend-judges.md)).
- **What the marks mean** stands between the title and the table: the label of each range on the page, with its first and last offset. A range that goes on beyond the page is named with its whole extent.

### Props

| Prop | Type | Default | What it does | Part |
| --- | --- | --- | --- | --- |
| `bytes` | `Uint8Array` | | A file, whole. This or `source` | 1 |
| `fileName` | `string` | required | The title, through `UntrustedText` | 1 |
| `level` | `HeadingLevel` | `2` | The place of the title in the outline | 1 |
| `source` | `ByteSource` | | Where to get the bytes, page by page | 2 |
| `scrollToOffset` | `number` | | A byte to bring into view | 2 |
| `pageSize` | `number` | `256` | Bytes in a page: a multiple of 16, at most 1,024 | 2 |
| `markedRanges` | `readonly HexViewRange[]` | | Bytes to mark: `offset`, `length` and `label` of each range | [#168](https://github.com/AlexisRoe/minerva-ui-lib/issues/168) |

```ts
interface ByteSource {
  /** Size of the file in bytes, if known. */
  size?: number | undefined
  /** Gives the bytes of one range. */
  read: (offset: number, length: number, signal: AbortSignal) => Promise<Uint8Array>
}
```

**Ranges that cannot be right:** one without whole numbers, before the start or after the end of the file, or with a length below 1 marks nothing, and the console names it while developing. Of a range that is partly outside, the part inside is marked. If the size is unknown, a range is outside only once the end is known. Marks never move the view: for that there is `scrollToOffset`.

Two helpers make a source: `fromBlob(file)` and `fromUrl(url, size)`. The size is optional: an app that knows it can give it, so that people see it.

### What `fromUrl` accepts

| Answer | What happens |
| --- | --- |
| 206 with exactly the range asked for and the size of the file | The bytes are shown. At the end of the file the range is shorter |
| 206 with another range, without one, with `*` for the size, or with several parts | Refused, before the content is read |
| 206 with more or fewer bytes than its range | Refused at the first byte too many, or at the end |
| 200 | Refused, before the content is read. Except with `Content-Length: 0` for the start: that is an empty file |
| 416 with the size, and the place is after the end | No bytes: the file ends before, or is empty |
| 416 otherwise, 401, 403, 404, 5xx and any other status | Refused. The error has a `status` for the app |
| A redirect | Not followed |
| `Content-Encoding` | Refused: the range would count compressed bytes |
| Another size than before, or than the app gave | Refused, so that two versions never mix |
| Nothing for 30 seconds, or no end | Given up |

A refused answer is cancelled, which closes the connection. The address has to be a path that `safeRedirectPath` would accept, or a full address of the app without name and password. Otherwise `fromUrl` throws.

### More bytes than a page

One page is shown, and the size beside the name says so: "2.4 MB, bytes 0 to 255 shown". Previous, Next and "Go to offset" lead to the other bytes, for `bytes` as well as for `source`. They are left out if there is only one page.

- **"Go to offset"** takes decimal or `0x`. The page starts at the row with that offset. Near the end it starts earlier, so that the last page is full. The byte is chosen and gets the focus once it is there.
- **`scrollToOffset`** leads there as well, but chooses nothing and leaves the focus alone.
- **Known size:** an answer with too many or too few bytes is refused.
- **Unknown size:** an answer with too many bytes is refused. One with fewer is the end of the file. If the page after the last has none, the view goes back to where people were.

`hex-pages.ts` decides which page is shown, asked for and kept. The table inside, `hex-table.tsx`, gets one page and its place, and counts everything in offsets of the file.

### Large files

Only one page is requested and shown. The last eight pages stay in memory (2 KB). A request that is no longer needed is cancelled, and a late answer is ignored.

Scrolling through the whole file, as in `CodeEditorView`, does not fit: a file of 1 GB has 67 million rows, and Chromium and WebKit cut a box at about 33.5 million pixels (measured), which is 19 MB of the file.

**Measured** on a MacBook with M2, in a production build, 256 bytes in the page, with layout: the first drawing takes 4 to 8 ms in Chromium and 8 to 17 ms in WebKit (median at 1280px and 320px), and the next page from a source that answers at once 5 ms and 8 to 16 ms. A page of 1,024 bytes needs up to 62 ms in WebKit at 320px.

Offsets are exact up to 9,007 TB (`Number.MAX_SAFE_INTEGER`). The code must not use JavaScript's bit operators for them, because those fail from 2 GB on.

### Interface states

| State | What the user sees and can do | Part |
| --- | --- | --- |
| Normal | The table. Choose with mouse, finger or keys, and copy with the keys | 1 |
| Empty | "This file is empty." | 1 |
| Loading | The rows stay, and their values are empty | 2 |
| Error | In place of the table it says so, and offers "Try again". The page buttons stay | 2 |
| Wrong length | The same, with its own sentence | 2 |
| Offset not in the file | The field says so. The page stays | 2 |

### Keyboard and screen reader

The role is `grid`, set to read-only, after the [ARIA guide for grids](https://www.w3.org/WAI/ARIA/apg/patterns/grid/).[^aria-grid] A plain table would be wrong, because bytes can be chosen.

| Key | What it does |
| --- | --- |
| Tab | Into the table, at the byte people were at, then on to the buttons |
| Arrow keys | One byte or one row |
| Home, End | Start or end of the row. With Ctrl: of the page |
| Page Up, Page Down | The page before or after, at the same place in it. Without one: the first or last row |
| Shift and one of these | Choose more bytes, inside the page |
| Ctrl+C or Cmd+C | Copy the chosen bytes |

- **Read aloud for each byte:** "4D, character M, offset 0x00000000", or "90, not printable, offset 0x00000002".
- **A marked byte** has its labels at the end: "4D, character M, offset 0x00000000, File signature".
- **Hidden from screen readers:** the text, the offsets at the side and the head, because each byte names all of it.
- **Position:** `aria-rowcount` and `aria-rowindex` tell which row of the whole file it is. If the size is unknown, the count is `-1`.
- **Announced by itself:** the number of chosen bytes if there are several, a new range and an error.
- **Focus** stays in the table when the width or the file changes and while a page loads. If the page fails, it goes to "Try again". Previous and Next keep it when they are switched off.

## 7. Security and privacy

The bytes come from attackers and may be malware. As numbers on a page they can do nothing.

| Threat | Control | Part |
| --- | --- | --- |
| Bytes become markup or code | Only two-digit numbers and the 95 printable ASCII characters reach the page, as text. Everything else is `·`. No HTML, no picture, no `blob:` address | 1 |
| The file name deceives | It goes through `UntrustedText` | 1 |
| The view seems to judge | It names no file type and warns of nothing. The component page says that this never means "safe" | 1 |
| A mark misleads | The app gives the range and its label, in its own words. A mark has no colour of a state. A range that is not in the file marks nothing | #168 |
| A copy carries a working address | A copy has numbers only, and the text in the sentence cannot be selected | 1 |
| The whole file arrives by mistake | A server may ignore a request for a part ([RFC 9110, 14.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-14.2)).[^rfc-9110] `fromUrl` then stops before it reads the content | 3 |
| A source gives more than asked | The answer is refused and shown as an error | 2 |
| Bytes go elsewhere | `fromUrl` accepts only the app's own address and follows no redirect | 3 |
| Something stays behind | Nothing in browser storage, logs or error texts. `fromUrl` asks with `cache: 'no-store'` | 1, 3 |

- **Data:** the view sends nothing about people and stores nothing.
- **What the backend does:** it checks who may read the file, and answers with `application/octet-stream`, `nosniff`, `Content-Disposition: attachment` and `Cache-Control: no-store` ([guide](../../packages/ui/docs/guides/security.md#the-bytes-of-an-attachment)).
- **New dependencies:** none.

## 8. Alternatives

| Option | Why not |
| --- | --- |
| `CodeEditorView` with a prepared text | No byte can be chosen, both sides cannot be chosen together, and a screen reader hears a long row of numbers |
| Only a short piece of the file | Enough for most people, but whoever wants to see more downloads the file |
| Pages and a stream | Much more code and no new insight |

**Decisions, accepted by the owner on 26 December 2026:** pages without streams; the name `HexView`, because it cannot edit; copying gives numbers only, with the keys and without a button; `fromUrl` and `fromBlob` come as part 3; a page has 256 bytes.

## 9. Tests and release

- **Tests:** `packages/ui/src/security/hex-bytes.test.ts`, `hex-pages.test.ts`, `byte-sources.test.ts` and `hex-view.test.tsx`, `packages/ui/tests/browser/hex-view.test.tsx`, `hex-view-pages.test.tsx`, `hex-view-marks.test.tsx`, `byte-sources.test.tsx` (with a real server) and `hex-view-media.test.tsx`, the stories, and `check:consumer`, which copies and turns a page from a server with real keys under the full CSP, and refuses a whole file.
- **By a person, before 1.0.0:** listen once with VoiceOver and with NVDA.
- **Release:** all three parts are planned for 1.0.0.

## 10. Work breakdown

Each part is its own pull request.

| Part | Requirements covered | Done when | State |
| --- | --- | --- | --- |
| 1. The table with `bytes`: look, choosing, keyboard, copying, contrast themes, paper | R4 (offsets), R5 to R10, R12 (empty file) | Its tests pass | Built |
| 2. Pages with `source`: loading, errors, "Go to offset" | R1, R3, R4, R5 (keys that change the page), R12 | Its tests pass | Built |
| 3. `fromBlob` and `fromUrl`, with a page on what the backend needs | R11 | Its tests pass | Built |

## 11. Open questions

None.

## Changes

| Date | Change | Reason |
| --- | --- | --- |
| 2026-12-26 | First version: the accepted plan, with part 1 built | |
| 2026-12-26 | Revoked on 27 December 2026, see [#168](https://github.com/AlexisRoe/minerva-ui-lib/issues/168) | |
| 2026-12-26 | Part 2 built. New: the sentence stays in view on a phone, the last page is full, and what happens if the size is unknown | The first was decided by the owner. The others came up while building |
| 2026-12-26 | Part 3 built. New: the optional `size` of `fromUrl`, the table of answers, and the limit of 30 seconds | They came up while building |
| 2027-01-01 | New: `markedRanges` marks bytes the app names, and their labels stand above the table | [#168](https://github.com/AlexisRoe/minerva-ui-lib/issues/168): people had to count to the bytes that are the evidence |

[^aria-grid]: W3C: ARIA guide for grids
[^rfc-9110]: RFC 9110, section 14.2: Range
