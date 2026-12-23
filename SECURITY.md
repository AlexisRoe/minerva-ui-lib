# Security policy

Minerva helps companies defend themselves against email threats, so reports about its own security come first.

## Report a vulnerability

**Please do not open a public issue, discussion or pull request.**

Use GitHub's private form: [Report a vulnerability](../../security/advisories/new). Only you and the maintainers can see it.

Include what you can:

- the affected version, component and browser
- steps to reproduce it, or a small example
- what an attacker could achieve
- a suggested fix, if you have one

**Do not send real emails, passwords, tokens or personal data.** Use invented senders and `example.com` addresses.

## What happens next

| Step                                                 | Target          |
| ---------------------------------------------------- | --------------- |
| We confirm that we received your report              | 3 working days  |
| We tell you our assessment and the planned next step | 10 working days |
| Fix for a critical or high severity problem          | 30 days         |
| Fix for a medium or low severity problem             | 90 days         |

These are targets from a small open source project, not guarantees. If something takes longer, we tell you why.

We agree on a publication date with you, normally when the fix is out and at the latest 90 days after your report. We publish a GitHub security advisory and credit you, unless you prefer to stay anonymous. There is no bug bounty.

## Supported versions

| Version              | Security fixes    |
| -------------------- | ----------------- |
| Latest minor version | Yes               |
| Older versions       | No, please update |

## Scope

**In scope**, for example:

- a component that lets content run as code, or that shows hostile email content as part of the interface
- ways around `UntrustedText`, `UntrustedUrl`, `SafeLink` or `safeRedirectPath`
- a weakness in the security headers or tool configuration that this library provides
- the command line tool writing outside the project, or running something it should not
- problems in the build, the release process or the published npm package
- the documentation site, https://minerva-ui.mnrv.cc

**Out of scope:**

- vulnerabilities in a dependency that do not affect this library. Please report those to that project.
- an app that switched off the protections, for example by allowing `unsafe-inline`
- results from automated scanners without a realistic attack
- denial of service, spam, social engineering, and testing on systems you do not own

The seven low-contrast colours in `docs/accessibility-status.md` are known and are not a security problem.

## Good-faith research

If you follow this policy, avoid harm and privacy violations, and give us reasonable time to respond, we consider your research authorised and will not take legal action against you for it.

## Check that you have the real package

- The npm package is **`minerva-ui-lib`**. The similarly named `minerva-ui` belongs to someone else.
- It has no install scripts. If an install asks you to approve a build script for it, stop and report it.
- To check the registry signatures of your installed packages, run `pnpm audit signatures`.
