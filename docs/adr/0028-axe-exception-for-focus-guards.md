---
type: Decision Record
title: 0028. axe leaves out Base UI's focus guards in NavigationMenu
---

# 0028. axe leaves out Base UI's focus guards in NavigationMenu

- **Status:** Accepted
- **Date:** 2026-12-23
- **Decided by:** Owner, 23 December 2026
- **Related:** spec sections 6.1 and 12, ADR 0003, `AGENTS.md` ("Never weaken a check to make it pass")

## Context

An open NavigationMenu panel renders in a portal. Base UI puts focus guards beside the trigger and around the panel: invisible elements that catch Tab and pass focus on at once, so that the panel follows its trigger in the tab order. They have `aria-hidden="true"` and `tabindex="0"`, which axe's rule `aria-hidden-focus` reports. Base UI offers no way to turn them off.

Popover has the same guards. axe does not report them there, because it skips the rule while a dialog is open. A navigation panel is not a dialog and must not claim to be one.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Leave the guards out of this one rule, in this one story file | Every other rule and element is still checked | An exception to a check |
| B. Wait for a change in Base UI | No exception | Phase 4 stays incomplete, for an open-ended time |
| C. A row of links without panels | No exception | Does less than shadcn's component and spec 6.3 |
| D. Give the panel the dialog role | axe passes | Screen readers would announce something untrue |

## Decision

We will narrow the selector of `aria-hidden-focus` to leave out `[data-base-ui-focus-guard]`, only in `NavigationMenu.stories.tsx`, because the guards never keep focus.

## Consequences

- **Better:** NavigationMenu ships with its panels and the right roles.
- **Worse:** axe would not notice if a guard started to keep focus. The stories "Keyboard" and "Tab leaves the panel" would: they go through every stop, forwards and backwards, and fail if focus lands on a guard.
- **Security and privacy:** none.
- **Follow-up work:** another component that needs this exception needs the owner's decision too.

## Evidence

With the exception in place, a temporary story with another hidden but focusable element still failed the rule, 23 December 2026.

## Review

At each Base UI update: remove the exception and run the stories. If they pass, delete it.
