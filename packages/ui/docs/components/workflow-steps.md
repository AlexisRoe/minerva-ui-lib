---
type: Component
title: WorkflowSteps
description: "What happens in a workflow, in order: what starts it, and what follows."
---

# WorkflowSteps

## What is it for?

What happens in a workflow, in order: what starts it, and what follows.

## When should I use something else?

- Instructions for a person to follow: a list with `StepNumeral`.
- How far something is: `Progress`.

## How do I import it?

```tsx
import { WorkflowStep, WorkflowStepContent, WorkflowStepHeader, WorkflowSteps, WorkflowStepTitle } from 'minerva-ui-lib/minerva/workflow-steps'
```

## Smallest working example

```tsx
<WorkflowSteps>
  <WorkflowStep>
    <WorkflowStepHeader icon={<ZapIcon />}>
      <WorkflowStepTitle>24 hours before the event</WorkflowStepTitle>
    </WorkflowStepHeader>
    <WorkflowStepContent>Active on Intro call</WorkflowStepContent>
  </WorkflowStep>
  <WorkflowStep>
    <WorkflowStepHeader icon={<MessageCircleIcon />}>
      <WorkflowStepTitle>Send a message</WorkflowStepTitle>
      <Badge variant="secondary">Sent</Badge>
    </WorkflowStepHeader>
  </WorkflowStep>
</WorkflowSteps>
```

## Parts, props and states

<!-- props: minerva/workflow-steps -->

| Part | Renders | What it is for |
| --- | --- | --- |
| `WorkflowSteps` | `<ol>` | What happens, in order: a trigger, then what follows from it. Set the width here. |
| `WorkflowStep` | `<li>` with a card | One step, on a card. A line joins it to the step before. `className` goes to the card. |
| `WorkflowStepHeader` | `<div>` | The title of the step beside its icon. A `Badge` with the state goes after the title. |
| `WorkflowStepTitle` | `<div>` | What happens. Make it a heading of the right level: `render={(props) => <h3 {...props} />}`. |
| `WorkflowStepContent` | `<div>` | The details of the step, if there are any. |

Props of `WorkflowStepHeader`:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `icon` | `ReactNode` | required | What kind of step it is, as an icon of 16px: `<ZapIcon />`. It is decoration, so the title must say it too. |

<!-- /props -->

## How do I adapt it?

1. Leave out `WorkflowStepContent` when the title says it all.
2. Put a `DropdownMenu` after the title for actions on the step.

## What must stay as it is, and why?

- Steps are `WorkflowStep`s directly inside `WorkflowSteps`. The list gives the order to screen readers.
- Say the state in words, such as "Sent". A colour alone is not enough.

## Keyboard and screen reader

- It is an ordered list. The icons and the lines are decoration and are not read.
