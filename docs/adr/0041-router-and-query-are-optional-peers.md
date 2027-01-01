---
type: Decision Record
title: 0041. React Router and React Query are optional peers
---

# 0041. React Router and React Query are optional peers

- **Status:** Accepted
- **Date:** 2026-12-24
- **Decided by:** Owner, 24 December 2026
- **Related:** [ADR 0004](0004-shared-instance-libraries-are-peers.md), which stays: both are still peers

## Context

`react-router` and `@tanstack/react-query` were required peers. Fingerprint Inspector, a website with one page and one request, needs neither. npm still installs both for it, `doctor` reports them as missing if they are left out, and `MinervaProviders` imports React Query even without a `queryClient`.

## Options

| Option | For | Against |
| --- | --- | --- |
| **1. Both optional, React Query only in `/query`** (chosen) | An app installs and ships only what it uses | Apps that pass `queryClient` have to change |
| 2. Only `react-router` optional | Breaks nothing | Every app keeps React Query, also in its bundle |
| 3. Change nothing | No work | Packages to update and audit that nobody uses |

## Decision

We will mark both as optional peers. `/router` alone imports React Router, and `/query` alone imports React Query. `/query` exports `QueryProvider`, and `MinervaProviders` loses its `queryClient`. Now is the time, because before 1.0.0 a breaking change costs least.

## Consequences

- **Better:** a small app has fewer packages, and a smaller bundle.
- **Worse:** an app that imports `/router` or `/query` without the package gets an error from its bundler, not from the package manager. The two guides name the package.
- **Security and privacy:** fewer packages in an app that does not use them. Sign-out is unchanged: `resetClientState` still clears every `createQueryClient`.
- **Follow-up work:** apps move the client: `<MinervaProviders i18n={i18n}><QueryProvider client={queryClient}>…</QueryProvider></MinervaProviders>`. `init` still sets up both, because most Minerva apps use them.

## Evidence

`tests/optional-peers.test.ts` fails if another folder imports one of them. `pnpm check:consumer` fails if `MinervaProviders` brings React Query into a bundle.

## Review

When Zustand turns out to be unused by most apps too: only `/store` imports it.
