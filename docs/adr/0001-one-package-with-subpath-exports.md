---
type: Decision Record
title: 0001. Publish one package with subpath exports
---

# 0001. Publish one package with subpath exports

- **Status:** Accepted
- **Date:** 2026-12-22
- **Decided by:** Owner, in the build specification (`docs/specs/INITIAL.md`, section 2, decision D1)
- **Related:** spec sections 4 and 12, [0006](0006-tailwind-v4-compiled-in-the-app.md), [0008](0008-esm-only.md)

## Context

Every Minerva frontend needs components, tokens, fonts, tool configuration and secure headers. Some of that runs in the browser, some in Node (Vite config, headers, CLI). Apps should be able to install, version and audit the library easily, and an app that uses one component should not pay for the rest.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. One package, subpath exports, no root export | One dependency to install, version and audit. Each import's cost is visible. Node code never reaches a browser bundle by accident. | Longer import paths. Every subpath is public API and needs care. |
| B. Several packages (`@minerva/ui`, `@minerva/vite`, ...) | Clear boundaries | Several versions to keep in step, more release work, a scope to register |
| C. One package with a root barrel export | Short imports | Tree-shaking depends on the bundler. Node and browser code mix. |

## Decision

We will publish one package, `minerva-ui-lib`, with subpath exports and no root `.` export. One dependency is easiest to audit, and subpaths keep browser and Node code apart.

## Consequences

- **Better:** one version, one changelog, one audit entry. `minerva-ui-lib/vite` can never end up in a browser bundle.
- **Worse:** every subpath in `exports` is a public promise. Removing one is a breaking change (spec section 13).
- **Security and privacy:** a smaller install surface. Node-only code (CLI, headers) stays out of browser bundles.
- **Follow-up work:** `publint`, `attw` and `size-limit` guard the exports map (spec section 12).

## Evidence

Spec section 1, success criterion 2: an app importing only `Button` ships no code from Dialog, Select, i18n, router or query. The prototype measured Button alone at 12.3 KB gzip.

## Review

If two Minerva apps need very different release cycles for Node tooling and components.
