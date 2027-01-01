---
okf_version: "0.3"
title: Documentation of minerva-ui-lib
description: How to build an app with minerva-ui-lib, the React library of all Minerva frontends. Use it for components, hooks, tokens, setup and security.
license: MIT
---

# Documentation of minerva-ui-lib

Everything you need to use the library, in the version you installed. It works offline.

**Coding agents** start with [agents.md](agents.md).

## Start

* [What Minerva UI is](guides/about.md) - What is in it, and which part do I need?
* [Installing](guides/installing.md) - How do I set up an app, and what do I do when something is wrong?
* [The two grounds](guides/grounds.md) - Light or dark?
* [Adapting components](adapting.md) - A component does not quite fit. What now?

## Build an app

* [Forms](guides/forms.md) - How do I check input and show errors?
* [Colours, sizes and other tokens](guides/tokens.md) - Which class do I use?
* [Routing](guides/routing.md) - Pages, titles, focus and error pages
* [Data from the server](guides/server-state.md) - Loading, errors and retries
* [Stores and sign-out](guides/stores.md) - Where does state belong?
* [Texts and languages](guides/i18n.md) - How do I translate?
* [Writing style](guides/writing-style.md) - What do we say, and how?
* [Contrast themes and printing](guides/contrast-and-print.md) - What happens when the system picks the colours, or on paper?
* [Testing](guides/testing.md) - How do I test my app?

## Keep it safe

* [Security](guides/security.md) - What does the library protect, and what is up to me?
* [Deployment headers](guides/deployment-headers.md) - How does my web server send the security headers?
* [Cloudflare](guides/cloudflare.md) - How do I serve an app from Cloudflare?

## Hooks

Small helpers for React, one import for each: `minerva-ui-lib/hooks/use-toggle`.

* [State](hooks/state.md) - On and off, counting, undo, the value from before
* [App](hooks/app.md) - Switching the language, the dark mode of the system, a cover for the first loading, the running build
* [Browser](hooks/browser.md) - Copying, saving a file, network, language, media queries, orientation, a tab in the background, routes after `#`
* [Page and elements](hooks/page-and-elements.md) - Events, keys, size, scrolling, coming into view
* [Time](hooks/time.md) - Waiting, slowing down, repeating, the clock

## Look something up

* [Components](components/) - one page for each component. All answer the same questions in the same order.
* `manifest.json`, one folder up: every component, prop, hook and token as data, for tools and agents. Don't use tokens with `"internal": true`: they may change in any release. So may the HTML and the class names inside a component.
