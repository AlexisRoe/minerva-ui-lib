# Third-party notices

minerva-ui-lib is released under the MIT licence (see `LICENSE`). It includes the following material, which keeps its own licence.

## Fonts

The font is licensed under the SIL Open Font License, Version 1.1. The full licence text ships beside it in the package's `fonts/` folder.

The package ships a modified version: subset to Latin and Latin Extended, converted to woff2, limited to weights 400 to 700 ([ADR 0020](https://github.com/AlexisRoe/minerva-ui-lib/blob/main/docs/adr/0020-font-subsetting-in-a-separate-project.md)). The licence names no Reserved Font Name, so the family name is kept.

| Font | Copyright | Source | Licence file in the package |
| --- | --- | --- | --- |
| Roboto Mono | Copyright 2015 The Roboto Mono Project Authors | https://github.com/googlefonts/RobotoMono | `fonts/roboto-mono-OFL.txt` |

## Logo and icons

| Material | Origin | Licence |
| --- | --- | --- |
| Minerva logo, mark and app icons (`packages/ui/assets/logo/`) | The owner's own work, designed with AI assistance (Claude, reviewed in Gemini). Copyright as in `LICENSE`. | MIT, the same licence as the code ([ADR 0015](https://github.com/AlexisRoe/minerva-ui-lib/blob/main/docs/adr/0015-logo-under-mit.md)) |

Interface icons come from Lucide, through the `lucide-react` dependency, which ships its own licence (ISC, Copyright (c) 2026 Lucide Icons and Contributors). These are in use:

| Icon | Used in |
| --- | --- |
| `Check`, `Minus` | `Checkbox` |
| `CircleAlert` | `FieldError`, and the notes of the parts in `/security` |
| `Bell`, `CircleAlert`, `CircleCheck`, `Info`, `MailWarning`, `TriangleAlert` | `Alert` |
| `User` | `Avatar` |
| `ChartColumn`, `Users` | `ChartFigure` |
| `Copy` | `CopyButton`, `UntrustedUrl` |
| `ChevronDown`, `Menu`, `PanelLeft` | `Sidebar` |
| `Menu` | `SiteNav` |
| `Search`, `X` | `SearchField` |
| `X` | `Toast`, `Dialog`, `Drawer` |
| `Minus`, `Plus` | `NumberField` |
| `ChevronLeft`, `ChevronRight` | `Calendar` |
| `Calendar`, `CircleAlert` | `DatePicker`, `DateRangePicker`, `DateTimePicker` |
| `ChevronRight`, `Ellipsis`, `House` | `Breadcrumb` |
| `ChevronDown` | `NavigationMenu`, `Accordion` |
| `ChevronDown`, `ChevronRight` | `Collapsible` |
| `ChevronLeft`, `ChevronRight`, `Ellipsis` | `Pagination` |
| `Check`, `ChevronDown`, `X` | `Combobox` |
| `Check`, `ChevronRight` | `DropdownMenu`, `ContextMenu` |
| `Check`, `ChevronDown`, `ChevronUp` | `Select` |
| `ChevronDown`, `ChevronUp` | `CodeEditorView` |
| `CircleAlert` | `AppErrorBoundary`, `createRouter` (error page) |
| `FileQuestionMark` | `createRouter` (not-found page) |
| `ArrowLeft`, `ArrowRight`, `ArrowUp`, `Bell`, `Bold`, `BookOpen`, `Calendar`, `ChartColumn`, `Check`, `ChevronDown`, `ChevronLeft`, `ChevronRight`, `CircleAlert`, `CircleCheck`, `CircleQuestionMark`, `Clock`, `Code`, `Copy`, `DoorOpen`, `Ellipsis`, `ExternalLink`, `Flag`, `Globe`, `Heading`, `House`, `Inbox`, `Info`, `Italic`, `KeyRound`, `Laptop`, `Link`, `List`, `ListFilter`, `ListOrdered`, `Mail`, `MailOpen`, `MailWarning`, `Menu`, `MessageCircle`, `Mic`, `Minus`, `NotebookPen`, `Palette`, `PanelLeft`, `Paperclip`, `Pencil`, `Plus`, `RefreshCw`, `Search`, `Settings`, `Sparkles`, `Sunrise`, `Ticket`, `Trash2`, `TriangleAlert`, `Undo2`, `Usb`, `User`, `Users`, `Video`, `X`, `Zap` | Exported from `minerva-ui-lib/icons`, as `CheckIcon` for `Check` and `TrashIcon` for `Trash2` |

## Hooks

22 of the 30 hooks in `minerva-ui-lib/hooks/` are adapted from [uidotdev/usehooks](https://github.com/uidotdev/usehooks). The others are the owner's own work: `useBuildInfo`, `useDownload`, `useHashRoute`, `useInitialLoading`, `useLanguage`, `useMediaQuery`, `useNow` and `useSystemGround`.

```
MIT License

Copyright (c) 2023 ui.dev

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Calendar

`Calendar` and the date pickers use `react-day-picker` 10.0.3, which brings `date-fns` 4.4.0 and `@date-fns/tz` 1.5.0. All three are dependencies, not copies, and each ships its own licence. An app that bundles a date picker ships their code, so their notices are repeated here. All are MIT:

| Package | Copyright | Source |
| --- | --- | --- |
| `react-day-picker` | Copyright (c) 2014-2026 Giampaolo Bellavite <io@gpbl.dev> and contributors | https://github.com/gpbl/react-day-picker |
| `date-fns` | Copyright (c) 2021 Sasha Koss and Lesha Koss https://kossnocorp.mit-license.org | https://github.com/date-fns/date-fns |
| `@date-fns/tz` | Copyright © 2024 Sasha Koss | https://github.com/date-fns/date-fns |

```
MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Component source

Components whose source file says "Adapted from shadcn" started from shadcn/ui's `base-nova` source (shadcn CLI 4.24.1) and were adapted to Minerva's tokens (spec 6.1). The others are built on Base UI directly.

```
MIT License

Copyright (c) 2023 shadcn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
