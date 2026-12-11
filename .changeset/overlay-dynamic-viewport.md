---
"starwind": patch
---

The Dialog and Sheet backdrops now cover the whole screen on mobile browsers. Before, the backdrop used the large viewport height, so when the browser's address bar or toolbar was showing, part of the page below the backdrop stayed uncovered or the backdrop ran under the toolbar. The change works the same in Astro, React, Vue, and Svelte.

Run `starwind update dialog sheet` to get the fix.
