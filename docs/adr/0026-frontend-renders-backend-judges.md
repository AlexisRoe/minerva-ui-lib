---
type: Decision Record
title: 0026. The frontend renders untrusted addresses; the backend judges them
---

# 0026. The frontend renders untrusted addresses; the backend judges them

- **Status:** Accepted
- **Date:** 2026-12-23
- **Decided by:** Owner, 23 December 2026, while reviewing Phase 3 (`docs/design/OPEN-QUESTIONS.md` P3-5 and its follow-up)
- **Related:** spec 8.2, threat model TM1 and TM3. Replaces [0018](0018-flag-mixed-script-hosts.md).

## Context

ADR 0018 made `UntrustedUrl` flag every host label that mixes scripts, with a plain-language note such as "This name mixes alphabets: Latin and Cyrillic." Phase 3 built it, together with a Punycode decoder and Unicode script detection. It also added a note for text before `@`.

At the Phase 3 review the owner rejected the "@" note: "Such things will be done by the backend, the frontend only needs to render safely." Asked whether that applies to the mixed-script note as well, the owner said yes.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Keep the ADR 0018 note in the frontend | Explains a look-alike domain in words, even without a backend finding | Detection logic in a UI library. A second opinion that can disagree with the backend's verdict. |
| B. Frontend renders only; the backend reports look-alikes as findings | One place decides what is suspicious. A smaller, simpler security module. | A look-alike shows only as Punycode until the backend reports it |

## Decision

We will keep detection out of the UI library. `UntrustedUrl` shows the address safely: as text, with the real host emphasised, non-ASCII hosts in Punycode with a note saying so, hidden characters as markers, and a defanged copy. It no longer checks scripts and gives no notes about tricks. Look-alike domains and other tricks are reported by the backend, as findings in plain language (DESIGN.md principle 4).

## Consequences

- **Better:** one source of judgement. The security module shrinks: no Punycode decoder and no script tables.
- **Worse:** without a backend finding, a whole- or mixed-script look-alike shows only as Punycode. Readers who don't know Punycode get only the note "International address, shown in its coded form".
- **Security and privacy:** TM1 and TM3 still hold for rendering: nothing becomes markup or a link, and the real host is shown. The look-alike control moves to the backend, outside this library's threat model (section 6).
- **Follow-up work:** the Inspect view and the Finding Bubble (Phase 6) show the backend's findings beside the address.

## Evidence

Phase 3 pull request #4: the mixed-script note, the Punycode decoder and the script detection are removed. The hostile-input file keeps the look-alike inputs (Latin with Cyrillic, Latin with Greek, whole-script Cyrillic, Punycode input, no scheme) and asserts that each shows in Punycode and never as Unicode.
