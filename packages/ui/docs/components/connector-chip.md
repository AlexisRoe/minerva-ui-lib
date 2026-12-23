# ConnectorChip

## What is it for?

A link to a connector: the Outlook add-on, Microsoft Exchange, Google, AWS. It stands in the footer and in the connector settings.

## When should I use something else?

- Any other link: `Link`.
- A label that is not a link: `Badge`.

## How do I import it?

```tsx
import { ConnectorChip } from 'minerva-ui-lib/minerva/connector-chip'
```

## Smallest working example

```tsx
<ConnectorChip href="/connectors/exchange">Microsoft Exchange</ConnectorChip>
```

## Parts, props and states

It takes the props of `Link`: `href` is checked, `render` takes your router's link.

## How do I adapt it?

1. A provider's logo goes before the name, at 16px and with `alt=""`: `<ConnectorChip href="…"><img src={logo} alt="" /> Google</ConnectorChip>`. Serve it from your own app.

## What must stay as it is, and why?

- It is the only component that shows a provider's name or logo. Minerva works with any mail provider, so the rest of the interface names none.
- Show a connector only when it is available.

## Keyboard and screen reader

- Tab reaches it. Enter follows it.
