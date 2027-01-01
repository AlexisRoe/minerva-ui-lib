---
type: Component
title: CodeBlock
description: Several lines of technical text, such as the headers of an email, a DNS record or a command to copy.
---

# CodeBlock

## What is it for?

Several lines of technical text, such as the headers of an email, a DNS record or a command to copy.

## When should I use something else?

- One value inside a sentence: `Code`.
- Names with their values, such as sender and date: `DescriptionList`.
- Raw email headers, source code or a log with line numbers, marks or many lines: `CodeEditorView`. It also treats every line as hostile by itself.
- The text of an email that people should read: `UntrustedText` in a `Card`.

## How do I import it?

```tsx
import { CodeBlock } from 'minerva-ui-lib/components/code-block'
```

## Smallest working example

```tsx
<CodeBlock aria-label="Install command">pnpm add minerva-ui-lib</CodeBlock>
```

## Parts, props and states

<!-- props: components/code-block -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `aria-label` | `string` | | What the lines are, such as "Email headers". Required, unless `aria-labelledby` names them. |
| `aria-labelledby` | `string` | | The id of the text that names the lines, instead of `aria-label`. |
| `children` | `ReactNode` | | The lines, as text. For lines from an email, put each one in an `UntrustedText`. |
| `wrap` | `boolean` | `false` | Breaks long lines instead of scrolling sideways. For text that people check, where nothing may be hidden at the edge. |
| `action` | `ReactNode` | | Stands below the lines, outside the grey box: a `CopyButton` for the same text. Not for lines from an email, because it would copy working addresses. |
| `className` | string or function of state | | Layout only, such as a height: `h-48`. |

<!-- /props -->

Every other `ScrollArea` prop works too. Data attribute: `data-wrap`. It has no colours for syntax.

## How do I adapt it?

1. Show everything without scrolling sideways: `wrap`.
2. Limit the height: `className="h-48"`. Choose one that cuts through a line, so people see that there is more.
3. Let people copy the lines: give `action` a `CopyButton` with the same text. It stands below the box, and `className` stays with the box.

   ```tsx
   <CodeBlock aria-label="Public key" wrap action={<CopyButton value={key}>Copy key</CopyButton>}>
     {key}
   </CodeBlock>
   ```

## What must stay as it is, and why?

- **Lines from an email are hostile.** Split them, and put each one in its own `UntrustedText`, so hidden characters become visible:

  ```tsx
  <CodeBlock aria-label="Email headers" wrap>
    {headers.map(({ id, line }) => (
      <Fragment key={id}>
        <UntrustedText text={line} />
        {'\n'}
      </Fragment>
    ))}
  </CodeBlock>
  ```

- Use `wrap` for such lines. The end of an address is often the part that matters.
- Always give it a name. People who use a keyboard stop at it, and the name tells them what it holds.

## Keyboard and screen reader

- When there is something to scroll, Tab stops at it and the arrow keys scroll it. When everything fits, Tab passes by.
- Screen readers say the name, then read the lines as ordinary text.
