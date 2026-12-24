# Publishing on npm

The steps only the owner can do. Everything else is in [Releases](README.md). Why it works this way: [ADR 0039](../adr/0039-stage-on-npm-from-the-release-workflow.md).

Labels are from the GitHub and npm documentation of 24 December 2026. The screens may differ a little.

## Once, before the first tag

### 1. Security reports and updates

1. Open [Settings → Advanced Security](https://github.com/AlexisRoe/minerva-ui-lib/settings/security_analysis).
2. Enable **Private vulnerability reporting**. The README and `SECURITY.md` send people there.
3. Enable **Dependabot alerts** and **Dependabot security updates**.

### 2. Protect the release tags

Two rulesets, because somebody on the bypass list probably bypasses every rule in it. [Settings → Rules → Rulesets](https://github.com/AlexisRoe/minerva-ui-lib/settings/rules), **New ruleset → New tag ruleset**, each with enforcement **Active** and the target pattern `v*`:

| Name | Bypass list | Rules |
| --- | --- | --- |
| `release tags: create` | Repository admin | **Restrict creations** |
| `release tags: protect` | Empty | **Restrict updates**, **Restrict deletions**, **Block force pushes** |

### 3. Create the environment `npm-release`

**Before the first tag.** If a workflow names an environment that does not exist, GitHub creates one without protection.

1. [Settings → Environments](https://github.com/AlexisRoe/minerva-ui-lib/settings/environments) → **New environment**. The name is exactly `npm-release`.
2. **Required reviewers:** yourself. Leave **Prevent self-review** off, or you may block your own release.
3. Turn off **Allow administrators to bypass configured protection rules**. Save.
4. **Deployment branches and tags → Selected branches and tags**: one rule of the type **Tag**, `v*`.
5. No secrets. There is no npm token anywhere.

### 4. npm account

2FA is on.

## The first version, by hand

**Done for 0.1.0, on 24 December 2026.** Kept for the record.

The workflow signs in as a trusted publisher, which is set up in the settings of the package. So the package has to exist first, and the workflow skips npm for the first version and says so.

**`0.0.0-stage` on npm is harmless.** npm creates this empty placeholder when somebody [stages a package that does not exist yet](https://docs.npmjs.com/staged-publishing). `latest` points to the real version, so nobody installs it by accident.

1. The tag is pushed and the GitHub release exists, with three files.
2. Publish exactly that tarball. **Work outside the repository:** inside it, npm stops because the project uses pnpm.

   ```bash
   mkdir ~/minerva-release && cd ~/minerva-release
   gh release download v0.1.0 --repo AlexisRoe/minerva-ui-lib
   shasum -a 256 -c minerva-ui-lib-0.1.0.tgz.sha256   # must say OK. Otherwise stop
   tar -tzf minerva-ui-lib-0.1.0.tgz                  # look through the files
   npm login
   npm publish ./minerva-ui-lib-0.1.0.tgz --access public --dry-run
   npm publish ./minerva-ui-lib-0.1.0.tgz --access public
   npm view minerva-ui-lib version                    # 0.1.0
   ```

3. On npmjs.com: the package → **Settings → Publishing access → Require two-factor authentication and disallow tokens** → **Update Package Settings**.

A version published by hand has no provenance. Later versions get it from the workflow.

## Once, right before the second version

**Set up the trusted publisher just before you push the tag.** npm lets it expire after 2 days without a successful publish, and it can't be edited, only deleted and created again.

On npmjs.com: the package → **Settings → Trusted publishing → GitHub Actions**. Upper and lower case count:

| Field | Value |
| --- | --- |
| Organization or user | `AlexisRoe` |
| Repository | `minerva-ui-lib` |
| Workflow filename | `release.yml` |
| Environment name | `npm-release` |
| Allowed actions | Staging only: leave `npm publish` and `npm dist-tag` off |

npm does not say whether staging alone counts as a successful publish. So approve the version within the 2 days too.

## Every version after the first

1. **On GitHub,** open the run of the release workflow → **Review deployments** → `npm-release` → **Approve and deploy**.
2. **On npmjs.com,** open **Staged Packages**. Download the tarball, and compare it with the `.sha256` file of the GitHub release.
3. **Approve** with 2FA. Only now can people install it. Or **Reject** it.

In a terminal, outside the repository:

```bash
npm stage list minerva-ui-lib
npm stage download <stage-id>
npm stage approve <stage-id>
```

The GitHub release is public before that. If you reject a version, say so in its GitHub release and release the next patch version.
