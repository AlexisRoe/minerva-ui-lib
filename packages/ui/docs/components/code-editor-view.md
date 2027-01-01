---
type: Component
title: CodeEditorView
description: Shows raw email headers, source code or a log file with line numbers, to read and not to edit.
---

# CodeEditorView

## What is it for?

Shows raw email headers, source code or a log file with line numbers, to read and not to edit. Your backend names the lines that prove a finding, and the view marks them, so an explanation can say "look at line 4".

## When should I use something else?

- A command, a DNS record or a few lines without numbers: `CodeBlock`.
- One value inside a sentence: `Code`.
- One subject, sender or file name: `UntrustedText`.
- Sender, date and subject with their names: `EmailSummaryCard` or `DescriptionList`.

## How do I import it?

```tsx
import { CodeEditorView } from 'minerva-ui-lib/security'
```

## Smallest working example

```tsx
<CodeEditorView title="Header of the email" text={email.header} markedLines={[4, 6, 7]} />
```

## Parts, props and states

<!-- props: security/code-editor-view -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `text` | `string` | | The whole text, exactly as it arrived. It is split at its line ends. Give this or `lines`. |
| `lines` | `readonly string[]` | | The lines, if your backend has split the text already. Give this or `text`. |
| `title` | `string` | required | What the lines are, in your own words, such as "Header of the email". Never text from an email. |
| `level` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `2` | The place of the title in the outline of the page. It looks the same at every level. |
| `markedLines` | `readonly number[]` | | The numbers of the lines to mark, as shown beside them. Your backend decides which. |
| `markLabel` | `string` | `'evidence'` | What a mark means, said to screen readers after the number. |
| `wrap` | `boolean` | `true` | Breaks long lines. Without it they scroll sideways, and the end of an address can be out of sight. |
| `firstLine` | `number` | `1` | The number of the first line, for a part of a longer text. |
| `maxLines` | `number` | | How many lines high the view gets before it scrolls in its own box. Left out, a text has its full height, and a long one is 20 lines high. Nothing is cut off. |
| `scrollToLine` | `number` | | The number of a line to bring into view, such as the first one of the chosen finding. It scrolls each time the number changes. |

<!-- /props -->

`CodeEditorView` passes on every other `<section>` prop, except `children`, `dangerouslySetInnerHTML` and `dir`.

- **`text` or `lines`:** a text is split at `\n` and `\r\n`. A carriage return alone is no line end: it shows as a marker, so it cannot pretend to start a header. The end of the last line starts no empty line.
- **Numbers** in `markedLines` and `scrollToLine` are those people see. With `firstLine={41}`, the second line is 42. While you develop, the console names marks that are outside the text.
- **Long lines:** 300 characters are shown. After them stands how many there are, and "Show more", which adds 5,000. Accents beyond 15 on one letter become markers, as in `UntrustedText`, so opening a line never piles them up.
- **Long texts:** from 500 lines on, or with more than 30,000 characters to show, the view scrolls in its own box and gets a search field. A hidden character counts as five. See below.
- **More than 200,000 lines:** the first 200,000 are shown, and the end says how many of how many. Show such a file in parts, with `firstLine`.

State attributes: `data-marked` and `data-line` on a line, `aria-current` on the line the search is at.

### Long texts

Only the lines in view are in the page, so 10,000 lines open at once. This has consequences:

- **The search of the browser misses lines.** The view's own field finds all of them. Enter goes to the next line, Shift and Enter to the one before. It looks for exactly these words, whatever the case, and never reads them as a pattern. It opens a long line as far as the words are, up to 50,000 characters. Beyond that it goes to the line, and you open it. A hidden character inside a word counts as a character.
- **On paper** nothing scrolls: 10,000 lines are printed at most, and the end says how many of how many. The rest of a long line is printed only if it was opened.
- **Another text starts afresh:** at the top, with nothing opened. The same lines in a new list change nothing.

### Copying

- A selection is copied without the numbers, with all lines between its ends, also those not in the page. Ctrl+A or Cmd+A in the box of a long text selects all its lines.
- Hidden characters are copied as people see them, such as `[U+202E]`, so that they do no harm where they are pasted.
- After each copy a sentence says that the addresses in it work. If a selection starts outside the lines, only the lines in the page are copied, and a long text adds how many of how many.
- There is no button to copy: it would make it too easy to pass on working addresses.

## How do I adapt it?

1. With a list of findings beside it, change `markedLines` and `scrollToLine` together:

   ```tsx
   <CodeEditorView title="Header of the email" text={email.header} markedLines={finding.lines} scrollToLine={finding.lines[0]} />
   ```

   The first time only the box scrolls. After that the page scrolls too, if the line is out of sight.
2. Limit the height with `maxLines`, counted in lines that do not wrap. The box never gets higher than most of the window.
3. For source code, set `wrap={false}`. Lines then scroll sideways, and the numbers stay in view.
4. Say what a mark means with `markLabel`, such as "changed".

## What must stay as it is, and why?

- **Every line goes through `UntrustedText`.** You cannot switch it off. Markup stays text, a zero-width space becomes a marker, and right-to-left letters cannot move the text around them.
- **A tab is a grey arrow, not a warning.** Many harmless headers start a line with one. Screen readers hear "tab". In every other component it keeps its marker.
- **It never works out which lines are evidence.** Your backend does. A mark is a grey ground and a reversed number, without a colour that reads as a verdict.
- **Nothing is cut off silently.** Whatever is missing, the view says how much.
- `title` and `markLabel` are your own words, never text from an email.
- No coloured syntax: that would need a parser that reads hostile text.
- Keep your own buttons outside. Nothing in the lines can be pressed, except "Show more".

## Keyboard and screen reader

- The view is a region with the name `title`, and the lines are a list. Each line is read as number, mark, then text: "4, evidence, Authentication-Results …".
- In a long text, screen readers also hear the place of a line, such as "4501 of 10000".
- A box that scrolls is a stop for Tab. The arrow keys, Page Up, Page Down, Home and End scroll it. A text that fits takes no focus.
- The search says what it found, such as "Line 4500, 2 of 11", or "Lines: 0 of 10,000".
- After "Show more" the focus stays at the button, or goes to the line when nothing is missing.
