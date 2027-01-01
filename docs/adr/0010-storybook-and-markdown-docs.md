---
type: Decision Record
title: 0010. Storybook for development, tests and the docs site; Markdown ships in the package
---

# 0010. Storybook for development, tests and the docs site; Markdown ships in the package

- **Status:** Accepted
- **Date:** 2026-12-22
- **Decided by:** Owner, in the build specification (`docs/specs/INITIAL.md`, section 2, decision D10)
- **Related:** spec sections 10, 10.1 and 10.2

## Context

The library needs a workshop, a visual reference, a test bench, a public docs site, and offline docs for people and agents in the installed version. Props tables should come from the TypeScript source. TypeScript is at 7.1.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Storybook 11 plus Markdown in the package | One tool for stories, tests (Vitest browser and axe) and the site. Storybook 11 reads props through the TypeScript 7.1 API. | A large dev dependency tree. Inline scripts need hashed CSP headers on the site. |
| B. TypeDoc plus a custom site | Pure API docs | TypeDoc does not run on TypeScript 7 yet |
| C. Separate docs for agents | Tuned per reader | Two versions drift apart |

## Decision

We will use Storybook 11 for development, visual review, tests and the public site, and ship the same Markdown in the package. There is one source for people and agents.

## Consequences

- **Better:** every story is a test. Docs work offline in the installed version.
- **Worse:** Storybook's inline scripts need a hash-based CSP on the site, with `style-src 'unsafe-inline'` allowed there only.
- **Security and privacy:** telemetry off, no cloud service. The site's relaxed headers must never reach `minerva-ui-lib/headers`.
- **Follow-up work:** `pnpm build:docs` writes `_headers`. The output folder stays `apps/docs/storybook-static`.

## Evidence

The prototype built with Storybook 11, read props through TypeScript 7.1 and ran stories as Vitest browser tests with axe **[verified]**. Storybook ran in Cloudflare's local runtime with hashed headers and zero violations **[verified]**.

## Review

When TypeDoc supports TypeScript 7, or if Storybook stops reading props from TypeScript 7.
