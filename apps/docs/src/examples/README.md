# Examples

Whole screens, built with the library's components. The app follows screenshots from the owner. All names, addresses and figures are invented. The gauge in `Insights.tsx` is a drawing in place of a chart.

`App.tsx` is one app, shown twice: "Desktop app", and "Desktop app on a phone" at 320px. There the navigation is a bar at the top, and the content a white card with 8px around it.

`Website.stories.tsx` shows the other layout: a product page and a documentation page, with the bar at the top and the footer (DESIGN.md, "Choose the layout"). `AppShell.tsx` is also the frame of the pages under "Views".

## Not in the library yet

| Part | How it could be built | New dependency |
| --- | --- | --- |
| Month picker | shadcn `calendar` | `react-day-picker`, `date-fns` |
| Charts | shadcn `chart`, without its `<style>` element, which the CSP blocks | `recharts` |

## Where the screens differ from the screenshots

- The current meeting is Ink, not orange. DESIGN.md has no orange.
- The third tab is "Teams", not "Leaderboard". DESIGN.md says "No leaderboards".
