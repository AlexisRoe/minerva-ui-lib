<!--
Fill in every section. Write "None" where nothing applies, and say why if it is not obvious.
Title: type(scope): what changes, for example "feat(dialog): add confirm and undo".
Found a vulnerability? Stop here and use SECURITY.md instead.
-->

## Original task

<!-- Quote or link the task as it was given, before any interpretation. -->

- **Issue or spec:** 
- **Task as given:**

  > 

- **What "done" means:** 

## Work done

<!-- What changed and why. Name the approach you chose, not every file. -->

- 

**Not done, or done differently than asked:** 

**Decisions:** <!-- Link the ADR in docs/adr/ if this is hard to reverse. -->

## Proof

<!--
One row per requirement. Proof is something a reviewer can check: a test name, command output,
a screenshot, a link to a CI run. "Tested locally" or "looks good" is not proof.
Mark anything you could not check as "Not verified" and say why.
-->

| Requirement | Proof | Result |
| --- | --- | --- |
| R1: |  | Pass / Fail / Not verified |

<details>
<summary>Commands and their real output</summary>

```
$ 
```

</details>

**Does the new test fail without the change?** <!-- Yes, and how you checked. Or: no test, because ... -->

**Screenshots:** <!-- For visual changes: before and after, on Paper and Midnight where both apply, at 320px and 1280px. -->

## Risk

- **Security:** <!-- Untrusted input, headers, dependencies, permissions, workflows. What could an attacker do now? -->
- **Privacy:** <!-- Any new data stored, logged or shown? Does anything identify an employee? -->
- **Breaking change:** <!-- Which one, and how do apps migrate? -->
- **How to undo this:** 

## Checklist

- [ ] The diff contains only what the task needs
- [ ] All checks pass, and none was skipped, weakened or silenced
- [ ] New or changed behaviour has a test, a story and docs
- [ ] Keyboard use and screen reader text were checked, for interface changes
- [ ] No secrets, real emails or personal data, screenshots included
- [ ] New dependencies are named above, with the reason
- [ ] The version is raised and `docs/releases/vX.Y.Z.md` is written, or no release is due (`docs/releases/README.md`)

**Written with an AI agent?** <!-- No. Or: yes, which one, and which person read the full diff. -->
