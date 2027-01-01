---
type: Component
title: Icons
description: The icons of the interface, one component each.
---

# Icons

## What is it for?

The icons of the interface, one component each. An app ships only the ones it imports.

## When should I use something else?

- The Minerva owl: `Logo`.
- A button with only an icon: `IconButton`, which asks for a name.

## How do I import it?

```tsx
import { SearchIcon } from 'minerva-ui-lib/icons'
```

## Smallest working example

```tsx
<SearchIcon />
```

## Parts, props and states

<!-- props: icons IconProps -->

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `size` | `16 \| 20` | `16` | The height and width in pixels. The stroke is 2px at both sizes. |
| `label` | `string` | | What the icon means, for screen readers. Leave it out where words beside it say the same: without it the icon is decoration. |

<!-- /props -->

Other `<svg>` props are passed on. The colour is that of the text.

| Icon | For |
| --- | --- |
| `ArrowLeftIcon` | Back to the page before |
| `ArrowRightIcon` | On to the next page or step |
| `ArrowUpIcon` | Sends what was written |
| `BellIcon` | Notifications |
| `BoldIcon` | Bold text |
| `BookOpenIcon` | Lessons and security terms |
| `CalendarIcon` | A date or a period |
| `ChartColumnIcon` | Figures and analytics |
| `CheckIcon` | Done, or chosen |
| `ChevronDownIcon` | Opens something below |
| `ChevronLeftIcon` | The previous one |
| `ChevronRightIcon` | The next one |
| `CircleAlertIcon` | Something failed |
| `CircleCheckIcon` | Done, or looked up |
| `CircleQuestionMarkIcon` | Help |
| `ClockIcon` | A time, or waiting |
| `CodeIcon` | Code inside text |
| `CopyIcon` | Copies something |
| `DoorOpenIcon` | The topic tailgating |
| `EllipsisIcon` | More actions |
| `ExternalLinkIcon` | Leaves Minerva |
| `FlagIcon` | Reports something |
| `GlobeIcon` | The topic safe browsing, and languages |
| `HeadingIcon` | A heading |
| `HouseIcon` | The start page |
| `InboxIcon` | An inbox, or an empty list |
| `InfoIcon` | A note |
| `ItalicIcon` | Italic text |
| `KeyRoundIcon` | The topic passwords |
| `LaptopIcon` | A device, such as a computer or a phone |
| `LinkIcon` | An address |
| `ListIcon` | A list with bullets |
| `ListFilterIcon` | Filters a list |
| `ListOrderedIcon` | A numbered list |
| `MailIcon` | An email |
| `MailOpenIcon` | An email that was read or released |
| `MailWarningIcon` | The topic phishing |
| `MenuIcon` | Opens the navigation on a phone |
| `MessageCircleIcon` | A message |
| `MicIcon` | Speak instead of typing |
| `MinusIcon` | Makes a panel small |
| `NotebookPenIcon` | Notes |
| `PanelLeftIcon` | Opens and collapses the sidebar |
| `PaletteIcon` | Graphics, drawing and media |
| `PaperclipIcon` | An attachment |
| `PencilIcon` | Changes something |
| `PlusIcon` | Adds something |
| `RefreshCwIcon` | Loads again |
| `SearchIcon` | Searches |
| `SettingsIcon` | Settings |
| `SparklesIcon` | The assistant |
| `SunriseIcon` | Today |
| `TicketIcon` | An event |
| `TrashIcon` | Deletes something |
| `TriangleAlertIcon` | Something to be careful about |
| `UndoIcon` | Takes an action back |
| `UsbIcon` | The topic USB sticks |
| `UserIcon` | One person |
| `UsersIcon` | A team |
| `VideoIcon` | A video call |
| `XIcon` | Closes or clears |
| `ZapIcon` | What starts a workflow |

## How do I adapt it?

1. An icon that is missing here: open an issue. Importing `lucide-react` yourself breaks the lint rule, and mixes strokes.

## What must stay as it is, and why?

- In a language from right to left, the arrows and chevrons to the left and right and `PanelLeftIcon` turn around. "Next" is always `ArrowRightIcon` or `ChevronRightIcon`.
- Pass `label` only when no words beside it say the same. Otherwise screen readers say it twice.
- An icon never carries a verdict. Write it.
- There is no padlock, shield or owl, on purpose: they promise a safety that no picture can prove.

## Keyboard and screen reader

- Icons take no focus.
