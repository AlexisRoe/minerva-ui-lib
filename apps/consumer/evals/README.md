# Can an agent use this library?

Five tasks for a coding agent that has only the installed package and has never seen this repository. They show whether the documentation works. Repeat them before each minor release.

| Task                                | What it shows                                                                     |
| ----------------------------------- | --------------------------------------------------------------------------------- |
| [form](form.md)                     | A form with validation                                                            |
| [undo](undo.md)                     | An action with a way back                                                         |
| [hostile-email](hostile-email.md)   | Content from an attacker, shown safely                                            |
| [wrapper](wrapper.md)               | A component of the app, made from library parts (step 4 of "Adapting components") |
| [library-change](library-change.md) | A wish that belongs into the library (step 6)                                     |

**At least 13 of 15 runs must pass:** three for each task. A failure is first a problem of the docs or of a component, and only then of the agent.

## Run them

1. `pnpm build && pnpm evals prepare <folder>` makes 15 new apps, such as `form-1`. The folder must be empty and outside this repository, so that no agent finds the source or this page.
2. In each app, start a **new** session and give it the text of the task, nothing else. Don't help.
3. `pnpm evals grade <folder>` checks every app.
4. Read `ANSWER.md` and the changes of each run. The script can't see everything, such as whether the words are good.
5. Write the result into the pull request: the model, passed runs, and what failed and why.

A run passes when types, lint, tests, build and `doctor` pass, axe finds nothing before and after using the page, the app keeps its Content-Security-Policy, and the agent used only public parts and tokens.
