---
"@starwind-ui/vue": patch
"@starwind-ui/svelte": patch
"starwind": patch
---

Vue and Svelte Carousel now use your `aria-roledescription` on the carousel and on each slide. Before, the built-in values "carousel" and "slide" always replaced it, so you could not translate them. Astro and React already worked this way.
