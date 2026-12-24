# Code

## What is it for?

A short technical value inside a sentence, such as the name of an email header.

## When should I use something else?

- A value from an email, such as a subject or an address: put `UntrustedText` inside, which shows hidden characters.
- A link from an email: never as text to copy without a check. Use `/security` components.
- A key to press: a `<kbd>` element.

## How do I import it?

```tsx
import { Code } from 'minerva-ui-lib/components/code'
```

## Smallest working example

```tsx
<p>
  The header <Code>Reply-To</Code> names another address.
</p>
```

## Parts, props and states

<!-- props: components/code -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `Code` | `<code>` | A short technical value inside a sentence, such as the name of an email header. |

<!-- /props -->

It has no props of its own. Every prop goes to the `<code>` element.

## How do I adapt it?

1. For several lines, put it in a `<pre>`: `<pre className="overflow-x-auto" tabIndex={0}><Code className="bg-transparent">…</Code></pre>`. The `tabIndex` lets people scroll it with the keyboard.

## What must stay as it is, and why?

- Long values break anywhere, so that nothing is hidden at the edge. Don't cut them off: the end of an address is often the part that matters.

## Keyboard and screen reader

- It takes no focus. Most screen readers read it like the text around it, so the sentence must make sense without the look.
