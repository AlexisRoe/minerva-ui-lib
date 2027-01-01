---
type: Guide
title: What Minerva UI is
description: What is in it, and which part do I need?
---

# What Minerva UI is

The shared React library of all Minerva frontends. One package, `minerva-ui-lib`, holds components, colours, fonts, security headers and tool settings, so every Minerva app looks and behaves the same.

## Why it exists

Minerva helps companies deal with suspicious emails. Two things follow from that:

- **The content is hostile.** Attackers write the subjects, names and links we show. The library shows them as plain text, makes hidden characters visible, and never turns them into something to click.
- **The readers are not security specialists.** So the interface is bold and plain, in black and white, with colour only for states, for datasets in a chart, and for the small square of labels that people colour themselves. It says what happened and what to do next.

## What is in it

| Part | For | Import |
| --- | --- | --- |
| Components | Buttons, forms, dialogs, tables. Named and built like shadcn/ui, on Base UI | `minerva-ui-lib/components/button` |
| Minerva components | Parts made for our products, such as `EmailSummaryCard` | `minerva-ui-lib/minerva/email-summary-card` |
| Hooks | Small helpers, such as `useDebounce` | `minerva-ui-lib/hooks/use-debounce` |
| Security | Showing content from emails, and safe links | `minerva-ui-lib/security` |
| App foundation | Providers, routing, texts, server data, stores | `minerva-ui-lib/app`, `/router`, `/i18n`, `/query`, `/store` |
| Settings | Vite, Vitest, TypeScript, Biome, security headers | `minerva-ui-lib/vite`, `/vitest`, `/headers` |

## Which one do I need?

- **You build an application:** start with `Sidebar`, `Card` and `Table`.
- **You build a website:** start with `SiteNav`, `Section` and `FeatureCard`.
- **You show anything that came from an email:** `UntrustedText`, `UntrustedUrl`, `UntrustedEmailAddress`. Never plain JSX or a normal link.
- **You are not sure:** open "Views" in Storybook for whole pages, and "Patterns" for parts of one, made of several components.

Every component page answers the same eight questions in the same order, for people and for coding agents. The pages ship with the package, in `node_modules/minerva-ui-lib/docs/`.
