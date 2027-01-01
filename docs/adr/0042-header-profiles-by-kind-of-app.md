---
type: Decision Record
title: 0042. One header profile for each kind of app
---

# 0042. One header profile for each kind of app

- **Status:** Accepted
- **Date:** 2026-12-25
- **Decided by:** Owner, 25 December 2026: "As strict as possible without losing a function. Different headers for different kinds of apps are fine"
- **Related:** [Spec 0003](../specs/0003-library-header-profiles.md)

## Context

One policy had to fit every app. The profile `app` allows `data:` images, forms, workers from its own address and any name for a Trusted Types policy. A site that needs none of these should not allow them. Fingerprint Inspector is such a site. It maintains stricter headers by hand and would get weaker ones from the library.

## Options

| Option | For | Against |
| --- | --- | --- |
| **1. A second, closed profile** (chosen) | The name says what an app gets. Nothing can widen it by accident | An app that needs one exception has to take `app` |
| 2. Make `app` stricter | One profile | Breaks apps with forms or `data:` images |
| 3. A switch for each directive | Fits every app | Nobody can tell from a configuration how strict it is |

## Decision

We will name profiles after the kind of app, and add `self-contained` for sites that load nothing from elsewhere. It refuses `connectSrc`, `imgSrc` and `frameAncestors` with an error that names `app`. `app` and `outlook-addin` do not change.

The one thing an app may add is `trustedTypes`, the names of its own policies. A name allows no other origin, and without the option the profile allows none. `outlook-addin` runs without Trusted Types, so it refuses the option instead of ignoring it.

## Consequences

- **Better:** a self-contained site gets its headers from the library without losing protection.
- **Worse:** a third profile to test. A new browser feature has to be added to the list by hand.
- **Security and privacy:** stricter where it is used, the same everywhere else.
- **Follow-up work:** `init` and `icons` do not offer the profile. An app sets it in `vite.config.ts`.

## Evidence

- `packages/ui/src/headers/headers.test.ts` holds all headers of the profile as full text.
- The 45 features were tested in Chromium with Fingerprint Inspector. `encrypted-media`, `ch-ua-*`, `midi` and `local-fonts` are not blocked, because that changes what the site reads about the browser.

## Review

When a second self-contained site needs an exception, or when browsers add a feature that should be off.
