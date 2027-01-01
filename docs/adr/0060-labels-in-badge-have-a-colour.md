---
type: Decision Record
title: 0060. Labels that people name may have a colour, as a small square in Badge
---

# 0060. Labels that people name may have a colour, as a small square in Badge

- **Status:** Accepted
- **Date:** 2027-01-01
- **Decided by:** Owner, 27 December 2026: labels in `Badge` are an exception to "colour only for states", and the library records it. On 1 January 2027 the owner approved the seven values, by pictures. With the ticket [#167](https://github.com/AlexisRoe/minerva-ui-lib/issues/167)
- **Related:** An exception to [0044](0044-bold-black-and-white.md), beside the one in [0047](0047-colours-tell-datasets-apart.md)

## Context

People sort cases with labels of their own, such as "Urgent", and give each one of seven colours to find it in a long list. In `Badge` every colour names a state: a red "Urgent" would look like "Failed". So Email Inspector asks for a colour and then shows only the word.

A label stands right beside a verdict, in the same row.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. No colour | Keeps the rule without an exception | People choose a colour and never see it |
| B. A filled badge in the chosen colour | Quick to find | Looks like a state |
| C. A square in the colours of the states | No new token | The same violet for "Suspicious" and for "Finance" would say something wrong |
| **D. A square in seven colours of its own** (chosen) | Shape and colour both differ from a state | Seven more colours on two grounds, for one component |

## Decision

We will use **D**: `<Badge color="red">`.

1. **Why a label may have a colour:** the person who reads it chose it. It is their own sign, not something Minerva says. Nothing else in the interface is like that, so this opens the door for nothing else. A category, a team or a product gets no colour because of it.
2. **Only a small square has the colour.** The badge keeps the look of `outline`. A fill stays reserved for states, and TypeScript refuses `color` beside one.
3. **Seven tokens of their own,** `label-red` to `label-gray`, for each ground. Only `Badge` uses them, and their role says so. They are not marked as internal, because [0057](0057-what-is-public.md) keeps that for palette colours and the focus ring. So their names stay until a major version; their values may change.
4. **Green stays harmless** because it is a square and no fill, is lighter and more yellow than `success`, stands in the same outline as the six others, and always has the word of a person beside it. Minerva never sets a label's colour and never derives a state from it.
5. **A fixed list.** The app passes a name, never a value. A name that is not in the list, such as one from an import, shows no square, and reaches neither a class nor a style.
6. **The word carries the meaning.** The square is hidden from screen readers and left out in a contrast theme.

## Consequences

- **Better:** people find their labels again, and a state still is the only thing with a coloured ground.
- **Worse:** colour no longer means a state everywhere. The more labels a list has, the less a verdict stands out.
- **Worse:** with a red-green deficiency some labels look nearly alike, and a few come near a state. Only the word and the shape tell them apart there.
- **Security and privacy:** somebody can call a label "Safe" and make it green. It is then the word of that person, in the look of a label. The name is untrusted text and goes through `UntrustedText`.
- **Follow-up work:** none.

## Evidence

- `pnpm check:contrast` has each square as a pair, at 3:1 against the ground, a card and a hovered row, in light and dark.
- Distances in OKLab × 100, where 8 is comfortable, on 1 January 2027. Deuteranopia and protanopia are simulated after Machado, Oliveira and Fernandes (2009). The method gives the figures of ADR 0047 again.

| Closest to a state | Light | Dark |
| --- | --- | --- |
| Normal sight | `red` and `error` 10.1, `green` and `success` 10.6, `orange` and `error` 11.6 | `yellow` and `warning` 10.2, `red` and `error` 13.1, `gray` and `info` 13.3 |
| Simulated | **`green` and `error` 4.1, `purple` and `info` 5.3, `yellow` and `error` 5.7,** `orange` and `success` 6.0, `red` and `success` 6.0 | `gray` and `error` 7.8, `yellow` and `warning` 8.2, `green` and `error` 9.1 |

| Closest to another label | Light | Dark |
| --- | --- | --- |
| Normal sight | `yellow` and `green` 10.2, `yellow` and `orange` 12.9 | `red` and `orange` 15.1 |
| Simulated | **`yellow` and `green` 2.5, `yellow` and `orange` 2.7, `red` and `green` 4.8** | **`orange` and `green` 4.0, `red` and `orange` 6.3, `red` and `green` 6.8** |

Seven colours that all reach 3:1 on white leave little room for differences in lightness, which is what people with a red-green deficiency would need. That is why the word is required.

## Review

When people take a label for a state, when an app needs an eighth colour, or when something other than a label asks for one.
