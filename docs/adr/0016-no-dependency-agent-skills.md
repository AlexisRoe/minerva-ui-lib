---
type: Decision Record
title: 0016. Dependency agent skills are not approved in this repository
---

# 0016. Dependency agent skills are not approved in this repository

- **Status:** Accepted
- **Date:** 2026-12-23
- **Decided by:** Owner, 23 December 2026, while reviewing Phase 0 (`docs/design/OPEN-QUESTIONS.md`, OQ8)
- **Related:** spec section 10.3, threat model TM11, [0010](0010-storybook-and-markdown-docs.md)

## Context

pnpm 12.11 and newer finds `skills/<name>/SKILL.md` in direct dependencies and, after `pnpm approve <package>`, links it into `.claude/skills`, where coding agents load it as instructions. tsdown 0.23.11 ships such a skill, and every install lists it as "awaiting approval". The spec treats shipped agent instructions as attack surface (section 10.3): agents act on them. A dependency update can change a skill's text without any code change.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. Approve no dependency skill in this repository | Only instructions this repository wrote, and the owner reviewed, steer agents here | Agents miss tool-specific tips |
| B. Read each skill, approve the harmless ones | Useful tips | Every dependency update can change the text, and the approval stays |
| C. Approve what pnpm offers | Convenient | Third parties steer agents in a security project |

## Decision

We will not approve agent skills from dependencies in this repository. Agents get their instructions from `AGENTS.md`, the spec and `docs/`, which CODEOWNERS protects. The "awaiting approval" notice on install is expected.

## Consequences

- **Better:** no third-party text reaches agents through a dependency update.
- **Worse:** a recurring notice on `pnpm install`. Agents may need to read tool docs themselves.
- **Security and privacy:** closes a path in TM11 (hostile instructions to agents).
- **Follow-up work:** none. Apps decide for themselves whether to approve `minerva-ui-lib`'s own skill, as spec 10.3 describes.

## Evidence

`pnpm install` output in Phase 0: "Packages awaiting approval: tsdown skills".

## Review

If pnpm adds pinning or signing of skill content, so an approval covers one reviewed version only.
