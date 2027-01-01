---
type: Decision Record
title: "0034. Two layouts: applications with a sidebar, websites with a top bar"
---

# 0034. Two layouts: applications with a sidebar, websites with a top bar

- **Status:** Accepted. The look of the frame is replaced by [0044](0044-bold-black-and-white.md)
- **Date:** 2026-12-24
- **Decided by:** Owner, 24 December 2026
- **Related:** `docs/design/DESIGN.md` "Choose the layout", `docs/design/OPEN-QUESTIONS.md` P6-3 and P6-15

## Context

The guideline knew one frame: a floating bar at the top, wide bands and a footer. It came from a product website. The library also has an application frame, `Sidebar` with the content as a card, shown in Storybook under "Examples / Desktop app" and "Desktop app on a phone". Nothing said when to use which.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. The top bar for everything | One frame | Little room for navigation, and a website's density in a tool |
| B. The sidebar for everything | One frame | Documentation and product pages look like tools |
| C. Two layouts with a clear rule | Each fits its purpose | Two frames to maintain |

## Decision

We will use **C**. If people work in it, it is an application: `Sidebar`, content in one card, a drawer on phones. This is the default. If they read it, such as documentation or advertising, it is a website: `AppNav`, bands, `AppFooter`. The ground, Paper or Midnight, is a separate choice.

## Consequences

- **Better:** the first design decision has a rule and an example.
- **Worse:** eight of the nine views in Storybook show product screens in the website layout. They no longer matched, and moved to the application layout the same day.
- **Security and privacy:** none.
- **Follow-up work:** done. `AppNav` and `AppFooter` sounded like applications, so they are now called `SiteNav` and `SiteFooter` (D16).

## Evidence

The owner's review of the examples in Storybook, 24 December 2026.

## Review

When the first real application is built with it.
