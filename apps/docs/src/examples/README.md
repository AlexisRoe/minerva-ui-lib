# Examples

Whole screens built with the library, after screenshots from the owner. They are examples, not exports: only `minerva-ui-lib` is imported from the library, and the rest lives in this folder. All names, addresses and figures are invented.

## Parts that the library does not have

| Part | Here | How to build it for the library | New dependency |
| --- | --- | --- | --- |
| App shell with sidebar | `AppShell.tsx` | shadcn `sidebar`, without the cookie it writes, plus the menu beside the rail | None |
| Conversation and question field | `chat.tsx` | shadcn `message`, `bubble`, `input-group`; `message-scroller` for long talks | None; `@shadcn/react` for the scroller |
| Month picker | `MonthPicker.stories.tsx` | shadcn `calendar` | `react-day-picker`, `date-fns` |
| Charts | SVG in `Insights.tsx` | shadcn `chart`, without its `<style>` element, which the CSP blocks | `recharts` |
| Week calendar | `WeekCalendar.tsx` | By hand: shadcn has none | None |
| Stat card | `Insights.tsx` | By hand, or a variant of Card | None |
| Workflow steps | `Blocks.stories.tsx` | By hand | None |
| Bottom navigation | `PhoneApp.stories.tsx` | By hand | None |
| Time slots | `Blocks.stories.tsx` | ToggleGroup, already in the library | None |

## Where they differ from the screenshots

- The current meeting is Ink, not orange. DESIGN.md has no orange.
- The third tab is "Teams", not "Leaderboard". DESIGN.md says "No leaderboards".
- The week calendar does not place meetings that overlap side by side, and has no line for the current time.
- The month picker and the week calendar have no arrow-key grid. Every day is a button in the tab order.
