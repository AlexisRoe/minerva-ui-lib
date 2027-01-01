---
type: Guide
title: Security checklist
description: What to check before a change that touches content from outside, links, headers, storage, dependencies or CI.
---

# Security checklist

Go through this before a change that touches content from outside, links, headers, storage, dependencies or CI. Put what matters into "Risk" in the pull request. If a threat is new or changes, update the [threat model](../security/threat-model.md).

**The frontend renders safely. The backend judges.** Don't add detection or warnings about content to a component ([ADR 0026](../adr/0026-frontend-renders-backend-judges.md)).

## Content from outside

- [ ] Subjects, senders, file names, links and calendar titles are hostile. They go through `/security` components.
- [ ] A component that shows such content takes strings, not `children`.
- [ ] No `dangerouslySetInnerHTML`, no HTML from emails, no translation shown as markup.
- [ ] Minerva's own buttons stand outside the quoted content.
- [ ] Hostile samples are in the tests: hidden and right-to-left characters, markup, look-alike domains, very long text.

## Links and navigation

- [ ] Links use `Link` or `SafeLink`. An address from an email is shown with `UntrustedUrl` and never linked.
- [ ] A redirect target from outside goes through `safeRedirectPath`.

## Browser protections

- [ ] No inline script, `style` element, `unsafe-inline` or `unsafe-eval`. Both CSP checks pass.
- [ ] Exceptions for the Storybook site stay out of `minerva-ui-lib/headers`.
- [ ] No lint rule about security is switched off.

## Data and people

- [ ] No tokens, email content or names in browser storage, logs, titles or URLs.
- [ ] Figures show teams, never one person.
- [ ] Error pages show no details.
- [ ] Samples and screenshots are invented.

## Dependencies

- [ ] It is really needed, and the owner agreed: new runtime dependency, GitHub Action or Storybook addon.
- [ ] Exact version, older than three days, lockfile committed.
- [ ] No install script, no network requests, no telemetry.

## Workflows and scripts

- [ ] Actions are pinned to a full commit SHA. `permissions` are as small as possible.
- [ ] Titles, descriptions and branch names reach a script through `env`, never inside `run`.
- [ ] No `pull_request_target`, no secrets, no dependency cache.
- [ ] A script writes only inside the repository.

## Instructions for agents

- [ ] Docs never tell an agent to switch off a check, run a remote script or send data anywhere.
