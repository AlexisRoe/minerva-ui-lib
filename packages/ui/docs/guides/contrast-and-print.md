---
type: Guide
title: Contrast themes and printing
description: What happens when the system picks the colours, or on paper?
---

# Contrast themes and printing

Some people let their system choose the colours, such as with a contrast theme in Windows. Others print a page or save it as a PDF. The library handles both. You only look after your own markup.

## Contrast themes

The browser replaces every colour with a few from the theme, and drops shadows. What was told apart by a fill alone then looks the same.

What the library does:

- Buttons, cards, badges, fields and menus have a line around them.
- What is chosen has the highlight colour of the theme: a radio button, checkbox, switch, toggle, tab, a cell of a grid, or the current page.
- The focus ring stays, and disabled controls have the theme's grey.
- Icons and the logo follow the text colour.

What you do:

- **Mark the state for screen readers,** with `aria-current`, `aria-pressed` or `aria-selected` on the link, button or tab. The highlight follows from it.
- **Give your own boxes `ring-1 ring-border` or a border.** Both become a line. A box with only a fill disappears.
- **Never show something by colour alone.** Add a word, an icon or a shape.

To see it, open the developer tools of Chrome or Edge, choose "Rendering", and set "Emulate CSS media feature forced-colors" to "active".

## Printing

A page prints black on white, also from the dark mode.

What the library does:

- The sidebar, the links and actions of `SiteNav`, `BottomNav`, `PageContents`, `SkipLink`, `CopyButton` and toasts are left out.
- An application prints its whole content, not only the part in view.
- `ActionBar` keeps its message, such as "2 changes are not saved", and loses its actions.
- A chart prints its numbers if they are open, and leaves out the button that opens them. In a contrast theme and on paper, marks and names tell its datasets apart.
- `Term` is a plain word, without its dotted line.
- `CodeEditorView` prints all lines of a long text, up to 10,000, and says so if there are more. Its search field is left out.
- `HexView` prints the bytes it shows, and what is marked or chosen.
- A table repeats its head on each page. Rows, cards, alerts and figures are not cut in two.
- Fills stay, so white words on black can be read.

What you do:

- **Hide what is of no use on paper** with `print:hidden`, such as a search field or a row of buttons:

  ```tsx
  <Button className="print:hidden">Export</Button>
  ```

- **Show what only paper needs** with `hidden print:block`, such as the date of the report.
- **Open what is folded.** Closed parts print closed.

To see it, open the print preview, or set "Emulate CSS media type" to "print" in the same "Rendering" panel.
