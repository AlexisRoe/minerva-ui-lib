---
type: Design
title: Minerva mission and direction
description: What Minerva is for, what it does, and the principles behind it, in order.
---

# Minerva mission and direction

Dec 22, 2026 · @Alexis

## Mission

**Minerva helps small and medium-sized companies turn their employees into an active defence against cyber threats, starting with email. It makes suspicious emails easy to report, helps IT administrators investigate and contain them without specialist knowledge, and gives every employee practical security training.**

In short: *Report easily. Respond confidently. Learn continuously.*

Minerva is open source and self-hosted. It is also a project for learning security by design and secure development, so how it is built matters as much as what it does.

## What Minerva does

Five capabilities build on each other: reports lead to verdicts, and verdicts show where training is needed.

| Capability | For whom | Goal | Status |
| --- | --- | --- | --- |
| Report | Employees | Report a suspicious email in seconds | Outlook add-on started |
| Inspect | IT administrators | Reach a sound verdict, with findings explained in plain language | Email inspector started |
| Respond | IT administrators, employees | Quarantine an email, release it if safe, and give the reporter feedback and recommendations | Planned |
| Understand | Management, IT administrators | See reporting behaviour and risks by team | Planned |
| Educate | Employees | Build safe habits through lessons and labs | Planned |

## Principles

When two principles conflict, the higher one wins.

1. **Secure by design.** Every reported email is treated as hostile input. Each application gets a threat model before it is built and runs with the fewest permissions it needs.
2. **Private by default.** Employees see their own data, and analytics show teams. Only named roles, such as the CEO or CISO, can view individuals, and that access is logged.
3. **Reporting stays effortless.** Without reports, no other capability has data to work with.
4. **Made for IT administrators.** Minerva explains its findings and suggests a next step. The administrator decides, and actions can be undone.
5. **Support, not blame.** Results lead to help and training, never to naming and shaming.
6. **Useful alone, stronger together.** Each application works by itself and shares data formats and interfaces with the others.
7. **Independent of the mail provider.** Provider-specific code stays in connectors, outside the core.

## Scope

Reporting, inspection and response cover email only. Training covers everyday security more broadly.

- **In scope:** email reporting, inspection, quarantine and release, reporter feedback, team analytics, and connections to Microsoft Exchange, Google and AWS.
- **Training topics:** phishing, passwords, safe browsing, USB sticks, tailgating, and common security terms and procedures.
- **Out of scope for now:** response actions beyond quarantine and release, and reporting of threats outside email.

## Feature check

A new feature belongs in Minerva only if every answer is yes.

1. Does it clearly improve one of the five capabilities?
2. Can an IT administrator or employee use it without security expertise?
3. Are its security risks understood, and does it collect only the data it needs?
4. Does it work in a self-hosted installation?
5. Can the other Minerva applications use its data or results?
