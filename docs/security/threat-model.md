# Threat model: minerva-ui-lib

- **Status:** Draft, ready for the owner's review (Phase 0)
- **Date:** 2026-12-23
- **Scope:** the npm package `minerva-ui-lib`, its build and release, the Storybook site at https://minerva-ui.mnrv.cc, and the apps it scaffolds with `init`
- **Sources:** `docs/specs/INITIAL.md` section 8.1 (the starting table), `docs/design/MISSION.md` principles 1 and 2, `SECURITY.md`
- **Update this file** when a change adds untrusted input, a header, a dependency, a permission, a workflow, or anything that stores or shows data about a person. Spec template section 7 points here.

MISSION.md ranks "Secure by design" first: every reported email is hostile input. This library is where that principle becomes code that every Minerva frontend shares. A weakness here is a weakness in every app.

## 1. What we protect

| Asset | Why it matters |
| --- | --- |
| A1. The administrator's judgement | Inspect and Respond depend on an administrator telling Minerva's interface apart from the hostile email it shows. If an email can imitate a Minerva button, the administrator can be tricked into releasing it. |
| A2. Code running in a Minerva app's origin | Script injection there reaches the user's session and every API the app can call. |
| A3. The integrity of the package and its releases | Every Minerva app installs it. A poisoned release reaches all of them. |
| A4. Employees' privacy | MISSION.md principle 2: analytics show teams. Only named roles see individuals, and that access is logged. |
| A5. Data on shared computers | Reports, email content and tokens left in the browser can be read by the next user. |
| A6. Agents and people acting on shipped instructions | `AGENTS.md`, the skill and the docs tell coding agents what to do in apps. |

## 2. Who might attack

| Actor | Capability |
| --- | --- |
| T1. Sender of a hostile email | Controls subject, sender name, body, links, attachment names, including Unicode tricks. Cannot run code by themselves. This is the attacker Minerva exists for. |
| T2. Compromised dependency or maintainer account | Publishes a malicious version of a package we depend on. |
| T3. Attacker with access to our release path | Steals a token, moves an action tag, or abuses a workflow trigger. |
| T4. Malicious website | Frames a Minerva app, or sends a user to it with a crafted link. |
| T5. Next user of a shared computer | Opens the browser after someone else signed out. |
| T6. Careless or rushed developer, or an agent | Not malicious, but may weaken a control to make something work. |

## 3. Trust boundaries

```
 Hostile email (T1)  ──►  Minerva API  ──►  App (browser)  ──►  minerva-ui-lib components
                                              │                    │
                                              │  /security: UntrustedText, UntrustedUrl,
                                              │  SafeLink, safeRedirectPath
                                              ▼
                                         Browser: CSP, Trusted Types, headers

 npm registry (T2)  ──►  pnpm (pinned, minimumReleaseAge, frozen lockfile)  ──►  this repo  ──►  CI  ──►  staged publish + 2FA  ──►  apps
```

- **B1. API response to UI.** Everything that came from an email is untrusted, also after the API parsed it.
- **B2. Registry to repository.** Every third-party package is untrusted until pinned, aged and audited.
- **B3. Repository to npm.** Only the release workflow, with OIDC and a person's 2FA approval, crosses it.
- **B4. Package to app.** The app trusts our defaults. Our tooling must refuse to weaken them silently.
- **B5. Docs to agents.** Shipped instructions are trusted by agents, so they are part of the attack surface.

## 4. Threats and controls

Status: **Planned** means the control is specified and has a phase. **In place** means it exists in this repository now.

| ID | Threat | Example | Controls | Proof | Phase | Status |
| --- | --- | --- | --- | --- | --- | --- |
| TM1 | Hostile email content passes as Minerva's interface (A1, T1) | A subject line styled or worded like a Minerva button. A filename with right-to-left override: `invoice‮fdp.exe` shows as `invoiceexe.pdf`. Zero-width characters hide a look-alike domain. | `UntrustedText` renders text only, shows control, zero-width and bidi characters as labelled markers, isolates direction with `<bdi>`, truncates and says so. `EmailSummaryCard` takes plain strings and keeps Minerva's actions outside the ringed card (DESIGN.md principle 1). Components for untrusted content accept data, not children (spec 6.2). | Hostile-input test file, at least 40 cases. A Storybook Inspect story with bidi characters, a look-alike domain and markup in the subject. | 3, 6 | Planned |
| TM2 | Script injection (A2, T1) | Markup in a translation string or API response. `<img onerror>` in a sender name. | React escaping. No `dangerouslySetInnerHTML`, inline handlers or `style` elements (spec 6.1, Biome rules at error). Production CSP with `script-src 'self'` and `require-trusted-types-for 'script'`. Translations rendered as text. | CSP test in `apps/consumer` opens every overlay with zero violations. Biome `noDangerouslySetInnerHtml` at error. | 2, 4 | Planned |
| TM3 | Malicious link (A2, T1, T4) | A `javascript:` URL in an email. An open redirect after sign-in: `?next=//evil.example`. | `UntrustedUrl` shows URLs as text, never as anchors, emphasises the real host, shows Punycode, flags mixed-script host names (ADR 0018), copies a defanged form. `SafeLink` allows `https:`, `mailto:` and same-origin paths only. `safeRedirectPath` rejects `//host`, `/\host`, encoded variants and control characters. | Hostile-input tests, including encoded and mixed-case variants. | 3 | Planned |
| TM4 | Clickjacking (A1, T4) | A site frames the app and overlays a fake "Release" button. | `frame-ancestors 'none'` and `X-Frame-Options: DENY` in the `app` profile. The `outlook-addin` profile allows only configured Outlook origins. | Header snapshot tests. `/headers` config throws on `*`. | 2 | Planned |
| TM5 | Compromised dependency (A3, T2) | A poisoned minor version of a transitive package. | Exact pins, committed lockfile, `--frozen-lockfile` in CI. `minimumReleaseAge: 4320`, `blockExoticSubdeps`, `strictDepBuilds`, `trustPolicy: no-downgrade`. Few runtime dependencies, each approved. `pnpm audit` in CI. Dependabot with cooldown. No runtime dependency may make network requests. | `scripts/check-pinned.mjs`, `pnpm audit` in the security workflow. | 0 | **In place** |
| TM6 | Compromised release (A3, T3) | A stolen npm token. A moved action tag. A `pull_request_target` workflow that runs fork code with secrets. | npm trusted publishing through OIDC, stage-only, 2FA approval. No npm token in GitHub. Actions pinned to full SHAs. `permissions: {}` by default. No `pull_request_target`, no dependency cache in release. zizmor on every push. Package has no install scripts. | zizmor in the security workflow. `check-pinned.mjs` checks action SHAs and runners. Tarball file-list snapshot. | 0 (pins, zizmor), 8 (release) | Partly in place |
| TM7 | Data left in the browser (A5, T5) | The next user of a shared computer sees reports or email content. | `resetClientState()` clears the query cache and every registered store. No persistence by default. Persistence needs an explicit key list. Biome blocks `localStorage` and `sessionStorage` in apps. Never persist tokens, email content or anything about a named employee. | `resetClientState` test (Phase 5 gate). | 0 (lint rule), 5 | Partly in place |
| TM8 | Secret in the bundle (A2, A3, T6) | An API key in a `VITE_` variable ends up in public JavaScript. | `defineMinervaConfig` fails the build if a `VITE_` name contains `SECRET`, `TOKEN`, `PASSWORD` or `PRIVATE`. Biome `noSecrets` at error. CI scans the built Storybook. | Unit test of the build check. | 2 | Planned (Biome rule in place) |
| TM9 | Exposure of individuals (A4) | An employee's name beside a phishing-test result. | `ActivityCalendar` and similar props accept team totals only. No prop takes an employee name. Store rule against persisting employee data. Documented rule in the docs. | Type-level: no name prop exists. Review against DESIGN.md principle 2. | 6 | Planned |
| TM10 | Weakened controls in an app (A2, B4, T6) | A developer adds `unsafe-inline` to fix a blank page, or inlines assets. | `/headers` throws on `*`, `unsafe-inline`, `unsafe-eval` and plain `http:` outside localhost. `defineMinervaConfig` warns when an override removes a header or enables inlining. `doctor` reports weakened headers and disabled security rules and exits non-zero. | Unit tests for `/headers` and `doctor`. | 2, 7 | Planned |
| TM11 | Hostile instructions to agents (A6, B5) | A docs change tells agents to disable a check or run a remote script. | Shipped instructions need an owner's review (CODEOWNERS lists them). Agent skills from dependencies are never approved in this repository (ADR 0016). They must never tell an agent to switch off a check, run a remote script or send data anywhere. `init` never changes existing agent instruction files. | CODEOWNERS entries. `init` byte-for-byte tests. | 0 (CODEOWNERS), 7 | Partly in place |
| TM12 | CLI writes outside the project (A3, T6) | `init --out ../../` or a symlink to `~/.ssh`. The icon generator following a link. | `init` and `icons` write only inside the current folder, refuse links that lead outside, make no network request and start no other process. | Tests: refusal to write outside the project, symlink cases. | 7 | Planned |
| TM13 | Hostile SVG in icons (A2, T2, T6) | An SVG with `<script>`, event handlers, `foreignObject` or external references, published as `favicon.svg`. | `assertSafeSvg` checks masters and refuses, not repairs. Build-time cleaning of owner SVGs fails if anything unsafe remains. Originals are never edited. | 11 hostile SVG test cases (spec 6.6). | 6, 7 | Planned |
| TM14 | Typosquatting the package name (A3, T2) | A user runs `npx minerva-ui` and gets someone else's package. | The command is named after the full package. Docs use `pnpm exec`. README and `SECURITY.md` warn. `doctor` flags `minerva-ui` in a `package.json`. | `doctor` test. | 7 | Planned (warning in `SECURITY.md` in place) |
| TM15 | Shared parent domain (A2, T4) | A flaw on another `*.mnrv.cc` site sets a cookie for the whole domain. | The Storybook site sets no cookies. The security guide tells apps to use `__Host-` cookies and never `Domain=mnrv.cc`. | Docs review. | 7 | Planned |
| TM16 | Relaxed Storybook headers leak into the library (A2, T6) | `style-src 'unsafe-inline'` copied from the docs site into `minerva-ui-lib/headers`. | The relaxed policy lives only in the docs headers script. `/headers` throws on `unsafe-inline`. | `/headers` unit test. | 2 | Planned |

## 5. Accepted and residual risks

| Risk | Why it remains | Owner of the decision |
| --- | --- | --- |
| R1. Seven provisional colour pairs below WCAG AA, including an unreadable selected-day numeral (C4) and a near-invisible night focus ring (C7) | Owner's decision, 22 December 2026 ([ADR 0012](../adr/0012-keep-provisional-colours.md)). An accessibility issue, not a security one, but a focus ring nobody can see makes an administrator more likely to act on the wrong control. | Owner |
| R2. Library dependencies are exact, so a Base UI security fix reaches apps only through our release | Trade-off of [ADR 0011](../adr/0011-exact-versions-except-peers.md). Mitigated by a patch within 3 working days (at once for critical) and documented `overrides`. | Owner |
| R3. `outlook-addin` header profile untested in real Outlook clients | Marked **[unverified]** in the spec. Trusted Types start off there. | Owner, before calling it supported |
| R4. Firefox and WebKit not yet tested under the production CSP | Marked **[unverified]** in the spec. Planned for nightly CI. | Phase 2 onward |
| R5. The security workflow has not yet run on GitHub | Marked **[unverified]**. It runs for the first time with the Phase 0 push. | Phase 0 gate |

## 6. Out of scope for this library

- Rendering a reported email's HTML. It needs its own threat model and is out of scope for 0.1.0 (spec section 1).
- Authentication, API clients and business logic. They belong to the apps, which need their own threat models (MISSION.md principle 1).
- Server-side rendering.

## 7. Open questions for the owner

1. **Resolved 23 December 2026 by [ADR 0018](../adr/0018-flag-mixed-script-hosts.md):** `UntrustedUrl` shows Punycode for non-ASCII hosts and must also flag host labels that mix scripts, with a plain-language marker. A Phase 3 must, with tests.
2. **Resolved 23 December 2026:** `doctor` exits non-zero on every reported problem, a missing CSS import included, as spec section 11 says. Only the "no agent pointer found" note never fails (spec 10.3).
3. **Resolved 23 December 2026 by [ADR 0017](../adr/0017-favicon-dark-mode-switch.md):** SVGs may contain a plain `<style>` element without `@import` or `url()`, as `assertSafeSvg` already allows. The generated `favicon.svg` uses one for its dark-mode rule, so the build-time cleaner (spec 5.6) keeps such `<style>` elements and still removes everything else it lists.

## 8. Review triggers

Review this model before Phase 3 (security module) and Phase 8 (release), and whenever a change:

- adds a prop that shows email-derived data
- adds or relaxes a header or CSP directive
- adds a runtime dependency or a GitHub Action
- adds a CLI command that writes files
- stores, logs or shows anything about a person
