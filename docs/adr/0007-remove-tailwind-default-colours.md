---
type: Decision Record
title: 0007. Remove Tailwind's default colours
---

# 0007. Remove Tailwind's default colours

- **Status:** Accepted
- **Date:** 2026-12-22
- **Decided by:** Owner, in the build specification (`docs/specs/INITIAL.md`, section 2, decision D7)
- **Related:** [0006](0006-tailwind-v4-compiled-in-the-app.md), docs/design/DESIGN.md

## Context

`DESIGN.md` has no red, amber or green: a verdict is stated in words, never in colour. Tailwind's default palette makes `bg-red-500` one keystroke away.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Start the theme with `--color-*: initial` | `bg-red-500` produces nothing. Only Minerva's colours exist. | Apps lose the default palette, by design. |
| B. Keep the defaults and rely on review | Familiar | A red "danger" badge slips in sooner or later |

## Decision

We will reset Tailwind's colours with `--color-*: initial` and define only Minerva's colours plus `white` and `black`.

## Consequences

- **Better:** the design rule is enforced by the build, not by review.
- **Worse:** a colour that `DESIGN.md` lacks needs a token first.
- **Security and privacy:** none.
- **Follow-up work:** a unit test confirms that `bg-red-500` generates no CSS (Phase 1).

## Evidence

`DESIGN.md`, "Tokens — Colors": "The palette has no red, amber or green."

## Review

If `DESIGN.md` adds a status palette.
