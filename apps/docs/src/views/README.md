# Views

Whole pages, built with the library's components. All names, addresses and figures are invented. Several components that are no whole page belong in [`../patterns`](../patterns).

Each folder is a group in Storybook. A test checks that both agree.

| Folder | What people do there | Pages |
| --- | --- | --- |
| `report` | Report an email, and read the answer | Report an email, Outlook task pane, Reporter feedback |
| `inspect` | Find out what is wrong with an email | Queue, Inspect an email, Findings of an email, Signals of an email, Progress of a case |
| `respond` | Decide, and undo | Quarantine list, Release an email, Report log |
| `understand` | See how things develop, and what a result means | Insights, Team overview, Management report, Result |
| `educate` | Learn | Lesson step, Guide |
| `settings` | Set Minerva up, and see who changed what | Company settings, Connector settings, Integration, Log |
| `website` | Get to know Minerva | Product and documentation, Plans, Navigation and page frame |
| `app` | What every app has | Desktop app, also on a phone, Forms such as signing in, Error pages |

They are examples, not a promise: [MISSION.md](../../../../docs/design/MISSION.md) says which areas of Minerva exist already.

- **`frame.tsx`** has the frame, the widths and the checks that views share.
- **`app/App.tsx`** is one app, shown twice: "Desktop app", and "Desktop app on a phone" at 320px. It follows screenshots from the owner. The current meeting is black, not orange, and the third tab is "Teams", not "Leaderboard": DESIGN.md says "No leaderboards".
- **`app/AppShell.tsx`** is the sidebar around most pages.
