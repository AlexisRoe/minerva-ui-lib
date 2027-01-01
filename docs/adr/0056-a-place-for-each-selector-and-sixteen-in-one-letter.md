---
type: Decision Record
title: 0056. Variation selectors pass only where Unicode knows them, and one character holds sixteen code points
sources:
  - resource: https://www.unicode.org/Public/18.0.0/ucd/emoji/emoji-variation-sequences.txt
    title: "Unicode 18.0: emoji-variation-sequences.txt"
  - resource: https://www.unicode.org/reports/tr51/
    title: "UTS #51: Unicode Emoji"
  - resource: https://www.unicode.org/Public/18.0.0/ucd/StandardizedVariants.txt
    title: "Unicode 18.0: StandardizedVariants.txt"
  - resource: https://www.unicode.org/reports/tr37/
    title: "UTS #37: Unicode Ideographic Variation Database"
  - resource: https://www.unicode.org/ivd/
    title: Ideographic Variation Database
  - resource: https://www.unicode.org/reports/tr15/#Stream_Safe_Text_Format
    title: "UAX #15: Stream-Safe Text Format"
---

# 0056. Variation selectors pass only where Unicode knows them, and one character holds sixteen code points

- **Status:** Accepted
- **Date:** 2026-12-26
- **Decided by:** The owner, 26 December 2026, with the pull request for [#138](https://github.com/AlexisRoe/minerva-ui-lib/issues/138)
- **Related:** [0025](0025-amber-hidden-character-marker.md), [0026](0026-frontend-renders-backend-judges.md), [0052](0052-only-the-lines-in-view.md), [0055](0055-the-browser-knows-the-emoji.md), threat model TM1. Changes what 0055 says about a selector alone

## Context

`UntrustedText` had two gaps.

1. **Variation selectors** are invisible and choose the shape of the character before them. There are 260. They had no marker, so a run of them could carry a whole message, one byte each.
2. **The limit counted what a reader sees as one character.** A letter with 10,000 joiners or accents was one, and was never cut.

Some selectors are ordinary: in ❤️, and in Chinese and Japanese names. Many scripts put several marks on a letter.

## Options

For the selectors:

| Option | For | Against |
| --- | --- | --- |
| A. Mark every selector | Nothing gets through | Markers in ordinary emoji and in names of people |
| B. Allow one after any character | Small | One hidden byte per letter in any text |
| **C. Allow one where Unicode knows it** (chosen) | Ordinary text stays clean | Some room is left, see below |
| D. The same, with the list of all registered names | Exact | A table of 39,509 entries in every app |

For the limit:

| Option | For | Against |
| --- | --- | --- |
| E. Cut the text at the first letter that holds too much | Draws least | Two dozen accents would hide the rest of a file name, such as `.exe` |
| **F. What is too much counts, and is marked, on its own** (chosen) | Nothing disappears. One rule for every component | Up to `maxLength` markers, as for any text of hidden characters |

## Decision

We will use **C** and **F**.

**One selector passes directly after these characters.** Every other one gets a marker, and so does each further one in a row.

| Selector | After | Source |
| --- | --- | --- |
| Any in an emoji that Unicode recommends, keycaps included | | ADR 0055 |
| U+FE0E, U+FE0F | The 359 characters that Unicode lists, without digits, `#` and `*` | [`emoji-variation-sequences.txt`](https://www.unicode.org/Public/18.0.0/ucd/emoji/emoji-variation-sequences.txt), [UTS #51](https://www.unicode.org/reports/tr51/), ED-8a and ED-9a: "the only valid" ones |
| U+FE00 to U+FE02 | The 1,002 pairs listed for Chinese characters | [`StandardizedVariants.txt`](https://www.unicode.org/Public/18.0.0/ucd/StandardizedVariants.txt). The browser's own normalization gives the same pairs, so there is no table |
| U+E0100 to U+E011F | Any unified Chinese character | [UTS #37](https://www.unicode.org/reports/tr37/) and the [Ideographic Variation Database](https://www.unicode.org/ivd/) of 2026-08-03, which uses only these 32 of 240 |
| U+180B to U+180D, U+180F | Any Mongolian letter | `StandardizedVariants.txt`. Unicode 18.0 added many pairs, so the rule is wider than the list |
| U+FE00 | 27 letters of Khamti, Aiton and Phake | `StandardizedVariants.txt` |

Unicode also lists selectors for mathematics, East Asian punctuation, and old scripts such as hieroglyphs. Those get a marker: they are rare in emails.

**In an address no selector belongs**, except in an emoji that Unicode recommends, because the browser drops it from a domain. `UntrustedUrl` reports it as before, and `UntrustedEmailAddress` marks it in the domain.

**The code points that Unicode reserves for more invisible characters** (`Default_Ignorable_Code_Point`) get a marker too. Otherwise a message would only have to move there.

**One character holds 16 code points at most.**

- After 15 marks on a letter, each further one gets a marker. A hidden character between them does not start the count anew.
- `maxLength` counts what is drawn: each marker is one, and each code point beyond 16 is one. So a text draws `maxLength` markers and `maxLength` × 16 code points at most.
- Where the number comes from: the longest characters we know people write have ten code points. These are the longest emoji and a Sanskrit cluster. A Tibetan stack has nine. In the texts we measured the longest had eight, with five marks in a row at most. Unicode uses 30 marks for its [Stream-Safe Text Format](https://www.unicode.org/reports/tr15/#Stream_Safe_Text_Format), "significantly beyond what is required for any linguistic or technical usage". 16 is our choice between the two, because marks pile up over the lines around them.

**A domain with hidden characters or a coded form is cut beyond 253 characters**, the most a domain can have (RFC 1035). Its end stays, because that says whose it is. A long domain in plain letters is still never cut. The name before the host of a web address is cut like the path.

## Consequences

- **Better:** a message in selectors is visible, and no letter escapes the limit. The numbers in the note match the screen.
- **Worse:** a hidden character inside a letter now counts by itself, so a text with many of them is cut earlier. A selector that some app adds to an emoji without need gets a marker.
- **Worse:** a mark too many is called "broken character", the closest words we have.
- **Security and privacy:** closes both gaps. **What can still be hidden:** one selector after each character that allows it. A Chinese character can carry about 5 bits this way, so 300 of them carry some 190 bytes, and nobody sees it, also because fonts without the shape draw nothing different. An emoji carries less than 2 bits, a Mongolian letter little more. Visible characters can carry a message as well, such as different kinds of spaces or look-alike letters. Finding that is the backend's job (ADR 0026). Up to 15 accents on a letter can still reach over the lines beside it. Nothing is stored or sent.
- **Accepted by the owner with this:** the room that is left, "broken character" for a mark too many, markers for the selectors of mathematics and old scripts, and that a long domain in plain letters is never cut.
- **Follow-up work:** none.

## Evidence

- `packages/ui/src/security/hidden-characters.test.tsx`: Unicode's lists, a message in selectors at each place, letters with 10,000 characters, 16 samples of scripts. 49 of its first 76 tests failed before the change.
- By hand on 2026-12-26: all 39,509 sequences of the Ideographic Variation Database pass. The Universal Declaration of Human Rights in the languages of two collections, and Genesis, Isaiah and Psalms in Hebrew with all signs (925 files), get no marker that they did not have before.
- Speed with 100,000 hostile characters, 13 kinds, slowest of each: showing a text took 7 ms in Chromium 161 and 5 ms in WebKit 27.2, and takes 18 and 20 now. A web address took 23 and 32, and takes 31 and 34. An email address took 117 and 42, and takes 40 and 45.

## Review

When people report markers in ordinary text. When the Ideographic Variation Database uses a selector beyond U+E011F.
