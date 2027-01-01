---
type: Decision Record
title: 0018. UntrustedUrl flags host names that mix scripts
status: deprecated
superseded_by: 0026-frontend-renders-backend-judges.md
---

# 0018. UntrustedUrl flags host names that mix scripts

- **Status:** Replaced by [0026](0026-frontend-renders-backend-judges.md)
- **Date:** 2026-12-23
- **Decided by:** Owner, 23 December 2026, while reviewing the Phase 0 threat model (open question 1)
- **Related:** spec section 8.2, threat model TM1 and TM3

## Context

Hostile emails use look-alike domains: a Cyrillic "а" in place of a Latin "a" makes a host that reads like a known brand. The spec has `UntrustedUrl` show non-ASCII hosts as Punycode, which exposes the trick to a reader who knows what Punycode means. Minerva's users are IT administrators and employees without security expertise (MISSION.md), and findings are stated in plain language (DESIGN.md principle 4).

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Punycode, plus a must-have marker for mixed-script labels | Explains the trick in words. Testable. | More logic in a security component. Some legitimate hosts mix scripts. |
| B. Same marker as a "could" | Less Phase 3 work | May be cut, leaving only Punycode |
| C. Punycode only | Simplest | Relies on readers decoding Punycode |

## Decision

`UntrustedUrl` will show Punycode for non-ASCII hosts and, as a Phase 3 must-have, flag every host label that mixes scripts with a plain-language marker from the `ui` i18n namespace.

## Consequences

- **Better:** a non-specialist sees, in words, that an address is built to deceive.
- **Worse:** legitimate mixed-script hosts are flagged too. The marker states a fact ("mixes alphabets"), not a verdict, so a false positive does no harm.
- **Security and privacy:** strengthens TM1 and TM3. No data leaves the browser. Script detection uses the platform's Unicode properties (`\p{Script=…}` in regular expressions), with no new dependency.
- **Follow-up work:** Phase 3: implement and add hostile-input cases (Latin with Cyrillic, Latin with Greek, whole-script Cyrillic look-alikes, Punycode input that decodes to mixed scripts) to the test file of at least 40 cases.

## Evidence

Spec section 8.2 and threat model TM1. Whole-script look-alikes (every letter Cyrillic) are not mixed; Punycode still exposes those. This is an assumption to test in Phase 3.

## Review

If the marker produces frequent false positives in real reports, or the browser platform offers a confusables check.
