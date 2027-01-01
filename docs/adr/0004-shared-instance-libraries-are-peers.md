---
type: Decision Record
title: 0004. Shared-instance libraries are peer dependencies
---

# 0004. Shared-instance libraries are peer dependencies

- **Status:** Accepted, changed in part by [0041](0041-router-and-query-are-optional-peers.md)
- **Date:** 2026-12-22
- **Decided by:** Owner, in the build specification (`docs/specs/INITIAL.md`, section 2, decision D4)
- **Related:** spec sections 3, 8.7 and 11, [0011](0011-exact-versions-except-peers.md)

## Context

React, React Router, TanStack Query, Zustand and i18next keep state in module-level singletons or React context. Two copies in one app break hooks and context. Tooling (TypeScript, Biome, Vite, Vitest, Tailwind) must also be the app's own copy, because the app runs it.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Peer dependencies, declared by `init` | One copy, chosen by the app. Visible to the app's lockfile and update tools. | The app has to declare them. `init` does this. |
| B. Regular dependencies | Nothing for the app to declare | Duplicate copies, broken hooks, hidden versions |

## Decision

We will declare shared-instance libraries and tooling as peer dependencies with ranges, and `init` writes them into the app with exact versions.

## Consequences

- **Better:** one React and one query client per app. The app controls patch updates.
- **Worse:** the library must be tested across a peer range. `tested-versions.json` records what was tested.
- **Security and privacy:** the app's own audit sees every version.
- **Follow-up work:** `defineMinervaConfig` deduplicates these packages. `doctor` reports duplicates.

## Evidence

The prototype showed that after `pnpm add minerva-ui-lib` alone, app code could not import `react` or `zustand`, because pnpm exposes only declared dependencies **[verified]** (spec section 11).

## Review

If pnpm changes how it exposes undeclared peers.
