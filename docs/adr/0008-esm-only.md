---
type: Decision Record
title: 0008. ESM only, no CommonJS
---

# 0008. ESM only, no CommonJS

- **Status:** Accepted
- **Date:** 2026-12-22
- **Decided by:** Owner, in the build specification (`docs/specs/INITIAL.md`, section 2, decision D8)
- **Related:** [0001](0001-one-package-with-subpath-exports.md), spec section 4

## Context

Every consumer is a Vite app on Node 26. Dual ESM and CommonJS builds double the output and bring the dual-package hazard.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. ESM only | Half the output. No dual-package hazard. Checked by `attw --profile esm-only`. | Tools that need `require()` cannot load it |
| B. ESM and CommonJS | Works everywhere | Two copies of every module, which can split React context |

## Decision

We will publish ESM only. The one exception is the small `.cjs` bin entry, which checks the Node version before loading the real CLI (spec section 11.1).

## Consequences

- **Better:** simpler build and exports map.
- **Worse:** none for the intended consumers.
- **Security and privacy:** none.
- **Follow-up work:** `attw` with the `esm-only` profile and `level: 'error'` runs in every build.

## Evidence

Phase 0 build: `tsdown` with `format: 'esm'`, `attw` and `publint` report no problems.

## Review

If a Minerva consumer that cannot load ESM appears.
