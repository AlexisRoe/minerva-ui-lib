---
type: Decision Record
title: 0015. The logo is released under MIT, like the code
---

# 0015. The logo is released under MIT, like the code

- **Status:** Accepted
- **Date:** 2026-12-23
- **Decided by:** Owner, 23 December 2026, while reviewing Phase 0 (`docs/design/OPEN-QUESTIONS.md`, OQ3)
- **Related:** [0014](0014-final-logo-in-assets.md), spec section 5.6, `THIRD-PARTY-NOTICES.md`, `LICENSE`

## Context

The package ships the Minerva logo and app icons (`packages/ui/assets/logo/`, processed into `Logo` and the default app icons). Spec 5.6 asks for the source and licence of every font and icon, and an MIT package may only contain files that may be redistributed. The owner designed the logo with AI assistance (Claude, reviewed in Gemini), as described in `docs/HOW-TO-STARTERGUIDE.md`.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Own work, MIT | One licence for the whole package. Simple for apps and forks. | Anyone may reuse the logo, including outside Minerva |
| B. Own work, all rights reserved, shipped for Minerva apps only | Protects the brand | A second licence to explain. Forks must remove the logo. |
| C. Another open licence, such as CC BY 4.0 | Attribution required | A second licence in the package |

## Decision

We will release the logo files under the MIT licence, with the copyright named in `LICENSE`. They count as the owner's own work, made with AI assistance.

## Consequences

- **Better:** one licence for everything that is not a font. No special rules for apps or forks.
- **Worse:** MIT grants no trademark protection. Anyone may use or change the logo, also for unrelated projects.
- **Security and privacy:** none.
- **Follow-up work:** `THIRD-PARTY-NOTICES.md` records the origin. OQ11 settles which copyright holder `LICENSE` should name.

## Evidence

The owner's statement of 23 December 2026, and `docs/HOW-TO-STARTERGUIDE.md`, step 3: "Had Claude design from those documents, then checked the result in Gemini".

## Review

If Minerva needs to protect its name or logo as a trademark, for example once other organisations deploy it.
