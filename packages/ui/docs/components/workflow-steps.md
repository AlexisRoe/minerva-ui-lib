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

| Part | Renders | Notes |
| --- | --- | --- |
| `WorkflowSteps` | `<ol>` | Set the width here. |
| `WorkflowStep` | `<li>` with a card | A line joins it to the step before. |
| `WorkflowStepHeader` | `<div>` | `icon`, 16px. A `Badge` goes after the title. |
| `WorkflowStepTitle` | `<div>` | `render` makes it a heading. |
| `WorkflowStepContent` | `<div>` | Optional. |

## How do I adapt it?

1. Leave out `WorkflowStepContent` when the title says it all.
2. Put a `DropdownMenu` after the title for actions on the step.

## What must stay as it is, and why?

- Steps are `WorkflowStep`s directly inside `WorkflowSteps`. The list gives the order to screen readers.
- Say the state in words, such as "Sent". A colour alone is not enough.

## Keyboard and screen reader

- It is an ordered list. The icons and the lines are decoration and are not read.
