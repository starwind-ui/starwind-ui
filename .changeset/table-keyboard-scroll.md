---
"starwind": patch
---

In Astro, React, Vue, and Svelte, you can now press Tab to reach a wide Table and use the arrow keys to scroll it horizontally. Tables that fit their container add no extra tab stop.

The scroll region uses a table caption or native label by default. Use `containerLabel` to give it a more specific name. Run `npx starwind@latest update table` to get the fix.
