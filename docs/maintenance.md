---
type: Guide
title: Maintenance
description: Recipes for the work that keeps this repository healthy.
---

# Maintenance

Recipes for the work that keeps this repository healthy. After each, run `pnpm verify`.

## Update dependencies

Dependabot opens grouped pull requests every Monday, and security updates at once. New versions wait at least seven days, because most malicious releases are found within days.

1. Read the changelog of anything that ships with the package: `dependencies` in `packages/ui/package.json`.
2. Wait for green checks, then merge.

By hand: change the exact version in the `catalog` of `pnpm-workspace.yaml`, then run `pnpm install`. `apps/consumer` and `tools/fonts` have their own versions and lockfiles: `pnpm --dir apps/consumer install`.

**An urgent security fix may be younger than three days.** Add that exact version to `minimumReleaseAgeExclude` in `pnpm-workspace.yaml`, name the advisory in a comment, and remove it later. Never lower the general limit.

Fixes in the package's own dependencies reach apps only through a new version of this library. Aim for three working days, and at once if critical ([ADR 0011](adr/0011-exact-versions-except-peers.md)).

## Update Playwright

The version and CI's container image must match ([ADR 0027](adr/0027-playwright-image-in-ci.md)). `pnpm check:pinned` fails if they don't.

1. Change `playwright` in `pnpm-workspace.yaml` and in `apps/consumer/package.json`. Update both lockfiles.
2. Change the tag **and** the `sha256` digest in `ci.yml`, `stories.yml` and `release.yml` in `.github/workflows/`.
3. `pnpm exec playwright install chromium firefox webkit`
4. A new Chromium may draw text a little differently, and CI then fails at the pictures. Look at them, and [accept them](guides/testing.md#accept-a-new-look).

If Playwright's Firefox does not start on your macOS, leave it out locally: `CSP_ENGINES=chromium,webkit pnpm verify`. CI always runs all three.

## Update Node.js or pnpm

- **Node.js:** `.node-version`. CI and Cloudflare read it. If the minimum rises, also change `engines` and `devEngines` in both `package.json` files and the numbers in `packages/ui/bin/check-prerequisites.cjs`.
- **npm, for staging only:** `NPM_VERSION` and `NPM_SHA512` in `release.yml`. `npm view npm@<version> dist.integrity` shows the checksum in base64. Older than three days, 11.15.0 or newer.
- **pnpm:** `packageManager` in the root, `apps/consumer` and `tools/fonts`.

## Update gitleaks

It scans every commit for secrets. Dependabot does not see it, because `security.yml` downloads it. Change `VERSION` and `SHA256` there. The checksum of `linux_x64.tar.gz` is in `checksums.txt` of the [release](https://github.com/gitleaks/gitleaks/releases).

## Change a token, the logo or the fonts

| Change | Edit | Then run |
| --- | --- | --- |
| Colour, size, radius, shadow | `packages/ui/src/lib/tokens.ts` | `pnpm generate`, `pnpm check:contrast` |
| Logo | The owner replaces the files in `packages/ui/assets/logo/` | `pnpm generate` |
| Fonts | `tools/fonts/settings.ts` | `pnpm fonts` ([ADR 0020](adr/0020-font-subsetting-in-a-separate-project.md)) |

Commit the generated files. If the look changes, also run `pnpm build:docs && pnpm screenshots`, and look at the pictures before you commit them. CI compares ten screens of its own: [accept a new look](guides/testing.md#accept-a-new-look).

## The documentation site

Cloudflare builds https://minerva-ui.mnrv.cc from `main` with `pnpm build:docs` and serves `apps/docs/storybook-static`. The owner's Cloudflare dashboard refers to both names, so don't rename them. This repository holds no deployment and no Cloudflare token.

- **Something is broken after a merge:** in the Cloudflare dashboard, go back to an earlier deployment. Then revert the commit in a pull request.
- **A page stays blank:** open the browser's console. A blocked script usually means that Storybook changed its inline scripts. `pnpm build:docs && pnpm check:docs-csp` shows the same locally.

## A release is broken

Tags are never moved or deleted. Release the next patch version, as described in [Releases](releases/README.md#something-is-wrong).

## A check fails without a change

| Check | Likely cause | Do |
| --- | --- | --- |
| Dependencies | A new advisory | Update the package. If there is no fix, the owner decides, with an ADR and an end date |
| Workflows | A newer rule in zizmor's data | Fix the workflow. Don't silence the rule |
| Secrets in the commits | A key was committed. Removing it later does not help, because the commit stays public | **Make the key invalid first**, where it was issued. Then tell the owner, who decides about the commit. If it is an invented key, put it together when the test runs, as `biome-preset.test.ts` does |
| Stories in Firefox and WebKit | A change since last night that only Chromium was tested with | `gh run list --workflow stories.yml` shows the first red night. Fix the component, not the test |
| The screens look like their pictures | Two merged changes that look different together, or a new container image | [Accept a new look](guides/testing.md#accept-a-new-look), after you looked at it |
| CSP or browser tests | A new browser version | Run it locally with the same Playwright version |
