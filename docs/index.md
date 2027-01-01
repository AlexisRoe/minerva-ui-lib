---
okf_version: "0.3"
title: Documentation for changing minerva-ui-lib
description: How the library is built, decided, tested and released. For people and agents who change it. Apps that use it read packages/ui/docs/.
license: MIT
---

# Documentation for changing minerva-ui-lib

Apps that **use** the library read [its own documentation](../packages/ui/docs/index.md), which ships with the package.

## Start

* [Architecture](architecture.md) - How the parts of this repository fit together, for people who change it.
* [Maintenance](maintenance.md) - Recipes for the work that keeps this repository healthy.
* [Start with a name](HOW-TO-STARTERGUIDE.md) - How the library grew from a name and a story, and how to start one the same way, step by step.

## Guides

* [Tasks and pull requests](guides/tasks-and-pull-requests.md) - How a task becomes a merged change.
* [Branches, commits and titles](guides/commits.md) - How branches, commits and pull requests are named.
* [Commands](guides/commands.md) - Every command of this repository, and what it does.
* [Recipes](guides/recipes.md) - Which files to touch for each kind of change, what to run, and what the pull request has to prove.
* [Testing](guides/testing.md) - How to list the cases of a change, and which test proves each one.
* [Documentation](guides/documentation.md) - How documents, comments, component pages and stories are written.
* [Security checklist](guides/security-checklist.md) - What to check before a change that touches content from outside, links, headers, storage, dependencies or CI.
* [Reviewing pull requests](guides/reviewing-pull-requests.md) - How an AI agent reviews a pull request in this repository.

## Design

* [Mission](design/MISSION.md) - What Minerva is for, what it does, and the principles behind it, in order.
* [Design guidelines](design/DESIGN.md) - Which token and component to use, when and why, with the tokens as data.
* [Open questions](design/OPEN-QUESTIONS.md) - Questions about the design that nobody has decided yet, each with the default in use.
* [Mythology](design/MYTHOLOGY.md) - Who the goddess Minerva is, and what her symbols have to do with security.

## Security

* [Threat model](security/threat-model.md) - What can go wrong with the library, its release and its apps, and what stops it.

## Specs, decisions and releases

* [Build specification](specs/INITIAL.md) - The build specification of the shared UI library for every Minerva frontend.
* [Specs](specs/) - One file for each larger piece of work, and a [template](specs/TEMPLATE.md).
* [Decision records](adr/) - One file for each decision, and a [template](adr/0000-template.md).
* [Releases](releases/README.md) - How a version is prepared and released, with its notes in one file for each version.
* [Publishing on npm](releases/PUBLISHING.md) - The steps of publishing on npm that only the owner can do.
