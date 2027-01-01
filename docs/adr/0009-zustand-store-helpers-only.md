---
type: Decision Record
title: 0009. Zustand as store helpers only
---

# 0009. Zustand as store helpers only

- **Status:** Accepted
- **Date:** 2026-12-22
- **Decided by:** Owner, in the build specification (`docs/specs/INITIAL.md`, section 2, decision D9)
- **Related:** spec section 7, [0004](0004-shared-instance-libraries-are-peers.md)

## Context

Apps need some client state that several distant components share. Without guidance, each app picks its own approach, and some persist sensitive data to browser storage. The library itself must never hold application state.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Ship `createAppStore` on Zustand, with rules | One pattern. Devtools only in development. Every store registered for `resetClientState`. Persistence off by default, explicit keys when on. | Zustand becomes a peer dependency |
| B. No store helper | Smaller scope | Every app invents its own. No central reset at sign-out. |
| C. Library-owned global store | Convenient | Library holds app state, breaks "useful alone" |

## Decision

We will ship a Zustand store factory and `resetClientState()`. The library never holds application state.

## Consequences

- **Better:** sign-out clears every registered store and the query cache in one call.
- **Worse:** apps must follow the state rule: server data in React Query, shareable view state in the URL, Zustand only for shared client state.
- **Security and privacy:** never persist tokens, email content or anything about a named employee. The Biome preset blocks `localStorage` and `sessionStorage` in apps.
- **Follow-up work:** the `resetClientState` test is the Phase 5 gate.

## Evidence

Threat model, "Data left in the browser" (`docs/security/threat-model.md`).

## Review

If React adds a built-in store that covers the same needs.
