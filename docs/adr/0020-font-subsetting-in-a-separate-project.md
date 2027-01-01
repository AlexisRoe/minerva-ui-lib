---
type: Decision Record
title: 0020. Subset fonts with subset-font, in a separate pnpm project
---

# 0020. Subset fonts with subset-font, in a separate pnpm project

- **Status:** Accepted. Inter is gone since [0044](0044-bold-black-and-white.md)
- **Date:** 2026-12-23
- **Decided by:** Owner, 23 December 2026
- **Related:** spec sections 3, 5.5 and 8.5, [0011](0011-exact-versions-except-peers.md), threat model TM5 and TM17

## Context

Spec 5.5 asks for self-hosted `woff2` files, subset to `latin` and `latin-ext`, within 200 KB for the Latin subset, made by a script that can be run again. The owner supplied TTFs: the Inter variable roman file alone is 854 KB. The stack in spec section 3 lists no tool that can subset or compress fonts, so a dependency had to be added.

The fonts change rarely. The owner asked that the tool be installed only when it is needed, not on every `pnpm install` or CI run.

## Options

| Option | For | Against |
| --- | --- | --- |
| A. `subset-font` (HarfBuzz as WebAssembly, BSD-3) | Runs in Node with pnpm. Supports variable-axis ranges. 9 packages in total. Output is byte-for-byte reproducible. | A new dependency with code that runs on the owner's machine |
| B. Python `fonttools` (`pyftsubset`) | The reference tool | Adds Python to local setup and to CI |
| C. Generate once, commit the files, no tool in the repo | Nothing to install | Output cannot be rebuilt from the repository |

For where the tool lives:

| Option | For | Against |
| --- | --- | --- |
| 1. A package in the root workspace | Simple | Every `pnpm install` and every CI run downloads it |
| 2. A separate pnpm project in `tools/fonts/`, with its own lockfile | Installed only by `pnpm fonts` | A second lockfile to audit and update |

## Decision

We will use **A** in a **separate project (2)**:

- `tools/fonts/` has its own `package.json`, `pnpm-lock.yaml` and `pnpm-workspace.yaml` with the root's supply-chain settings. `subset-font` is pinned to 2.10.0.
- `pnpm fonts` installs it from that lockfile and runs `tools/fonts/subset.ts`. The tool writes `packages/ui/fonts/*.woff2`, the OFL texts and `packages/ui/css/fonts.css`, and records SHA-256 hashes of every input, output and the settings in `tools/fonts/fonts.lock.json`.
- The generated files are committed. CI never installs the tool: `scripts/check-fonts.ts` compares the hashes and checks the Latin budget. If a source font, a licence or the settings change without a rerun, CI fails with "Run `pnpm fonts`".

## Consequences

- **Better:** normal installs and CI skip the tool. The font files are reproducible: two runs give identical hashes.
- **Worse:** a second lockfile. Dependabot and the security workflow now cover `tools/fonts` as well.
- **Security and privacy:** the tool runs only on the machine of whoever regenerates the fonts. A compromised tool could write a malicious font file; the hash check proves only that the committed files are the tool's output. So a font regeneration is reviewed like a dependency update (threat model TM17).
- **Follow-up work:** none.

## Evidence

- `pnpm fonts`: `inter-latin.woff2` 95.6 KB, `inter-latin-ext.woff2` 126.0 KB, `roboto-mono-latin.woff2` 14.3 KB, `roboto-mono-latin-ext.woff2` 10.6 KB. Latin subset 109.9 KB of 200 KB.
- Second run: `fonts.lock.json` identical.
- `grep -c subset-font pnpm-lock.yaml` at the root: 0.
- `pnpm --dir tools/fonts audit --dev`: no known vulnerabilities.

## Review

When the fonts or the subsets change, or if `subset-font` stops being maintained.
