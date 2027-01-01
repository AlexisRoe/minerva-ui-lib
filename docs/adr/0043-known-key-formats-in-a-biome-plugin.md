---
type: Decision Record
title: 0043. A Biome plugin finds keys in a known format
---

# 0043. A Biome plugin finds keys in a known format

- **Status:** Accepted
- **Date:** 2026-12-25
- **Decided by:** Follows from requirements R11 and R12 of [spec 0003](../specs/0003-library-header-profiles.md). The owner accepts it by merging the pull request
- **Related:** [Threat model](../security/threat-model.md), TM8

## Context

The Biome preset reported secrets where there were none: in Fingerprint Inspector 16 times in the app and 67 times in its tests. People stop reading a rule like that, or switch it off.

The spec raises `entropyThreshold` of `noSecrets` to 90 and expects that keys in a known format are still found. They are not. Biome judges most of them by how random they look.

| Threshold | False alarms in the app | AWS, Slack | GitHub, npm, JWT, Stripe |
| --- | --- | --- | --- |
| Default | 16 | Found | Found |
| 65 | 3 | Found | 1 to 9 of 40 |
| 85 | 1 | Found | None |
| 90 | 0 | Found | None |

## Options

| Option | For | Against |
| --- | --- | --- |
| **1. Threshold 90 and a plugin for known formats** (chosen) | No false alarms, and every known format is found | A second list of formats, and Biome 2.6.2 or newer |
| 2. Threshold 90 alone | Simple | A GitHub token in the code goes unnoticed until it is pushed |
| 3. Keep the default | Finds unknown formats too | The false alarms stay |

## Decision

We will ship `configs/known-secrets.grit` with the preset. It looks for the formats that `scripts/check-secrets.ts` knows. Neither it nor `noSecrets` runs in tests and fixtures, which hold invented keys.

## Consequences

- **Better:** what the rule reports is worth reading.
- **Worse:** a key without a known format, or a Stripe key, is only found if it looks very random. A key in a test is not found by Biome at all.
- **Security and privacy:** `doctor` reports a comment that silences the plugin. The scan of the commits is the second line.
- **Chinese, since 1 January 2027:** `noSecrets` also takes Chinese words for keys, 116 times in `packages/ui/src/i18n/ui.zh.ts`. The owner decided that for this one file of the repository the threshold is 65, together with the plugin. The preset for apps stays as it is.
- **Follow-up work:** a new format goes into the plugin, `check-secrets.ts` and the test.

## Evidence

- Biome 2.6.11, with 40 random keys for each format and threshold, on 25 December 2026.
- `packages/ui/tests/biome-preset.test.ts` runs the preset on the known false alarms and on one key for each format.
- The whole preset reports nothing in Fingerprint Inspector, with Biome 2.6.10 and 2.6.11.

## Review

When Biome's `noSecrets` finds known formats whatever the threshold is.
