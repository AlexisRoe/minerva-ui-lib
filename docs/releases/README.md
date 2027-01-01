# Releases

One file for each version, `vX.Y.Z.md`. When its tag arrives on GitHub, the [release workflow](../../.github/workflows/release.yml) runs every check, publishes the file, without its header, as the GitHub release with the tarball, its checksum and the SBOM, and stages the tarball on npm. These files are the changelog; there is no second one ([ADR 0036](../adr/0036-release-notes-and-tags.md)).

## When

- **Before 1.0.0:** when the owner asks for a release.
- **From 1.0.0 on:** every change to the npm package is a release. A merge that changes only docs for this repository, CI, Storybook or tests is none.

"The package" is everything that `packages/ui` ships, its `docs/` and `README.md` included.

## Which version

| Change | From 1.0.0 on | Before 1.0.0 |
| --- | --- | --- |
| Apps must change something: a removed export, a renamed token, a stricter header, a raised peer range | major | minor |
| Something new, and nothing breaks | minor | minor |
| A fix, a faster or safer version, corrected docs | patch | patch |

The highest one counts. The [commit types](../guides/commits.md) say the same.

## What is promised

From 1.0.0 on, apps can rely on the left column. A change there that breaks an app needs a new major version ([ADR 0057](../adr/0057-what-is-public.md)).

| Promised | Not promised |
| --- | --- |
| Every import in `exports` of `packages/ui/package.json`, with the names it exports | Files that are not in `exports` |
| Props, their defaults, and the data attributes in `manifest.json` | The HTML inside a component, its class names, other attributes, and exact pixels |
| Tokens in `manifest.json`: colours named after their use, text styles, space, corners, shadows. The name and the use stay | Tokens with `"internal": true` there, such as `ink` and `focus-ring-night`. The exact value of any token |

A fix for a security problem may break a promise. The release notes then say so first.

## Prepare, in the pull request of the task

1. Raise `version` in `packages/ui/package.json`, and the same number for `minerva-ui-lib` in `apps/consumer/pnpm-lock.yaml`.
2. Copy [`TEMPLATE.md`](TEMPLATE.md) to `docs/releases/vX.Y.Z.md` and fill in its [header](../guides/documentation.md#the-header-of-a-document) and every section.
3. Run `pnpm check:release`. CI does the same.

If another pull request took the number first, take the next one.

## Release, after the merge

Agents do this when the owner asks for it or the task includes a release. The tag belongs on the commit on `main`, never on the branch.

```bash
git fetch origin main
git switch --detach origin/main
pnpm check:release vX.Y.Z
git tag -a vX.Y.Z -m "vX.Y.Z"
git push origin vX.Y.Z
```

Then watch the workflow, and look at the result:

```bash
gh run list --workflow release.yml --branch vX.Y.Z   # repeat until the run for this tag appears
gh run watch <id> --exit-status
gh release view vX.Y.Z
```

A version with a suffix, such as `1.0.0-beta.1`, becomes a pre-release.

**npm:** the workflow only stages the version. The owner approves it, and publishes the very first version by hand: [Publishing on npm](PUBLISHING.md).

**Rehearsal:** `gh workflow run release.yml --ref main` checks and packs what is on `main`, and publishes nothing. The files are in the run, as the artifact `release`, and the text of the GitHub release as `notes`.

## Something is wrong

| Problem | Do |
| --- | --- |
| The workflow failed before the GitHub release existed | Fix the cause. If the tagged commit is fine, run the workflow again. Otherwise release the next patch version |
| The text has a mistake | Correct the file in a pull request, then `node scripts/release-notes.ts vX.Y.Z > notes.md && gh release edit vX.Y.Z --notes-file notes.md`. The script leaves out the header |
| The version is broken | Release the next patch version, and say so in both texts |

**Never move, delete or push a tag again.** People and tools may already rely on it.
