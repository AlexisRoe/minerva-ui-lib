# Open questions

Only questions that nobody has decided yet. Each has a default, which the build uses until the owner decides.

**When a question is decided, delete its row.** The result goes to the component page, spec, token or code it concerns, with the reason beside it. Write an [ADR](../adr/0000-template.md) if it is hard to reverse. Earlier entries, such as "P4-1" in an old ADR, are in the git history of this file.

| Question | Default until decided |
| --- | --- |
| Devices without Arial Black, such as Android and Linux | They show the headline in their bold sans. No font is delivered |
| The fills of a table that shows when something happens, such as reports by weekday and time (Patterns / Screens / Chart forms) | Four steps: no fill, `muted`, `day-reports`, `foreground`. The number always stands in the cell |
| The size of a report on paper (Patterns / Screens / Management report) | It prints at 90%, so that it fits on two A4 pages with margins up to 20 mm |
