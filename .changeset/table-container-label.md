---
"@starwind-ui/runtime": minor
"@starwind-ui/astro": minor
"@starwind-ui/react": minor
"@starwind-ui/vue": minor
"@starwind-ui/svelte": minor
"starwind": patch
---

A wide Table can now be scrolled with the keyboard in Astro, React, Vue, and Svelte. Before, the box that scrolls sideways could not be reached with the Tab key, so columns past the edge of the screen needed a mouse or a touch screen.

While the table is wider than its box, the box is a labelled region in the Tab order, with a visible focus ring. Arrow keys scroll it once it has focus. When the table fits, the box adds no Tab stop and no region, so the Tab order stays as it was. The new `containerLabel` prop sets the name that screen readers announce for the region. The default is "Table". Set it to the subject of the table, for example `containerLabel="Recent invoices"`, when a page has more than one table or when you translate the name.

Plain HTML can use the same behavior with `data-sw-table` and `data-container-label` on the scroll box, through `initStarwind` or the new `createTable` Runtime controller.

Run `starwind update table` to get the fix.
