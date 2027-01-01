---
type: Spec
title: "Spec: <title>"
description: <One sentence that says what is built, and for whom>
# Delete this line once it is approved.
status: draft
# Who wrote this, and when: docs/guides/documentation.md. An agent writes its own name, never "human:".
# generated: { by: "human:<GitHub name>", at: "YYYY-MM-DDThh:mm:ssZ" }
---

# Spec: <title>

<!--
Copy this file to docs/specs/NNNN-short-title.md. Delete the comments and any section that truly
does not apply. Small fixes need no spec. Write one when the work takes more than a day, touches
security or privacy, or when several solutions are possible.
-->

| | |
| --- | --- |
| **Status** | Draft / In review / Approved / Built / Dropped |
| **Owner** | |
| **Created / updated** | YYYY-MM-DD / YYYY-MM-DD |
| **Capability** | Report / Inspect / Respond / Understand / Educate / Foundation |
| **Related** | Issues, ADRs, other specs |

## 1. Summary

<!-- Three sentences at most: what, for whom, and why now. -->

## 2. Problem

<!-- What happens today, who is affected, and how you know. Describe the problem, not the solution. -->

## 3. Feature check

<!-- From MISSION.md. If an answer is no, the feature does not belong in Minerva. -->

| Question | Answer and reason |
| --- | --- |
| Does it clearly improve one of the five capabilities? | |
| Can an IT administrator or employee use it without security expertise? | |
| Are its security risks understood, and does it collect only the data it needs? | |
| Does it work in a self-hosted installation? | |
| Can the other Minerva applications use its data or results? | |

## 4. Goals and non-goals

**Goals**

- 

**Non-goals** <!-- What a reader might expect, but will not get. -->

- 

## 5. Requirements

<!--
Each requirement gets an ID, which stays the same for good. Pull requests refer to it as proof.
"Must" blocks the release, "should" needs a reason to skip, "could" is optional.
Write acceptance criteria that someone else can check with a clear yes or no.
-->

| ID | Priority | Requirement | Acceptance criterion | How it is proven |
| --- | --- | --- | --- | --- |
| R1 | Must | | Given ..., when ..., then ... | Test, screenshot, measurement |
| R2 | Should | | | |

## 6. Solution

<!-- The approach in plain words first. Then interfaces, data and components, with a sketch if it helps. -->

### Interfaces and data

### Interface states

<!-- For user interfaces. Say if it needs one ground: light or dark. -->

| State | What the user sees and can do |
| --- | --- |
| Normal | |
| Loading | |
| Empty | |
| Error | |
| Undo | |

**Wording:** <!-- Finding, reason, next step. No alarm, no blame. -->

**Accessibility and languages:** <!-- Keyboard, focus, screen reader text, 320px, longer translations. -->

## 7. Security and privacy

<!-- Every reported email is hostile input. Update docs/security/threat-model.md if this adds a threat. -->

| Threat | Who or what could cause it | Control | Proof |
| --- | --- | --- | --- |
| | | | |

- **Data:** what is collected, why, who can see it, how long it is kept
- **Permissions:** the fewest that work
- **Individuals:** can anyone see results of a named person? If so, who, and is the access logged?
- **New dependencies:** name, reason, licence, install scripts

## 8. Alternatives

| Option | Why not |
| --- | --- |
| Do nothing | |

<!-- If the choice is hard to reverse, record it as an ADR and link it. -->

## 9. Tests and release

- **Tests:** unit, browser, accessibility, hostile input
- **Release:** order of steps, migration, how to undo it
- **Afterwards:** how we notice that it works, using team data only

## 10. Work breakdown

<!-- Steps small enough for one pull request each. -->

| Step | Requirements covered | Done when |
| --- | --- | --- |
| 1 | R1 | |

## 11. Open questions

| Question | Who decides | By when | Default until then |
| --- | --- | --- | --- |
| | | | |

## Changes

| Date | Change | Reason |
| --- | --- | --- |
| YYYY-MM-DD | First version | |
