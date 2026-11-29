---
"@starwind-ui/astro": patch
"@starwind-ui/react": patch
"@starwind-ui/vue": patch
"@starwind-ui/svelte": patch
"starwind": patch
---

Astro Tabs now put `role="tablist"`, `role="tab"` and `role="tabpanel"` in the server HTML. The Tabs Indicator gets `role="presentation"`. Before this update, Astro Tabs got these roles only when the Tabs script started in the browser.

Progress now puts `aria-valuemin`, `aria-valuemax` and `aria-valuenow` in the server HTML in Astro, React, Vue and Svelte. A screen reader can read the progress value before the page script runs. When `value` is `null` (an indeterminate Progress), the HTML has no `aria-valuenow`. The server values are the same values that Progress sets when its script starts. If `min` is larger than `max`, Progress swaps them, and it keeps the value between the two limits.
