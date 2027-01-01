---
type: Decision Record
title: 0057. What apps can rely on from 1.0.0
---

# 0057. What apps can rely on from 1.0.0

- **Status:** Accepted
- **Date:** 2026-12-26
- **Decided by:** The owner, 26 December 2026
- **Related:** [0036](0036-release-notes-and-tags.md), [#127](https://github.com/AlexisRoe/minerva-ui-lib/issues/127), spec section 13

## Context

From 1.0.0 on, a breaking change needs a new major version. Nobody had written down what counts as one. The package also ships palette colours and one helper that only the library needs, and apps can reach them.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Promise everything an app can reach | Simple to say | Each change of a class name or a colour would be a major version |
| B. Promise names and behaviour, not the inside | Room to improve the look and the HTML | Somebody has to say what is inside |
| C. Remove what is not meant for apps | Nobody can use it by mistake | Palette colours have to be in the CSS, because the others are made of them |

## Decision

We will use **B**. The list stands in [Releases](../releases/README.md#what-is-promised). `manifest.json` marks tokens that are only for the library with `"internal": true`: all palette colours, and `focus-ring-night`. No component, hook or token is removed.

A fix for a security problem comes before a promise.

## Consequences

- **Better:** apps and agents can see what they may use, and the look can still improve.
- **Worse:** an app that styles the inside of a component can break with any release. Nothing stops it from doing so.
- **Security and privacy:** a stricter header stays a breaking change, unless it closes a hole.
- **Follow-up work:** none.

## Evidence

A search in fingerprint-me, the first app, on 26 December 2026 found no class made from a palette colour.

## Review

When an app needs something that is marked as internal.
