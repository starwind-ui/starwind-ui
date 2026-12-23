---
"starwind": patch
---

A wide Table can now be scrolled with the keyboard in Astro, React, Vue, and Svelte. Before, the box that scrolls sideways could not be reached with the Tab key, so columns past the edge of the screen needed a mouse or a touch screen.

The scrollable box is now a labelled region in the Tab order, with a visible focus ring. Arrow keys scroll it once it has focus. The new `containerLabel` prop sets the name that screen readers announce for the region. The default is "Table". Set it to the subject of the table, for example `containerLabel="Recent invoices"`, when a page has more than one table or when you translate the name.

Run `starwind update table` to get the fix.
