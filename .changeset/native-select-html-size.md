---
"starwind": patch
---

Use `htmlSize` to set how many options NativeSelect shows at once. A value of 2 or more displays a listbox. You can add `multiple` to let users select more than one option. Listboxes use the browser's natural height and hide the default dropdown chevron. The visual `size` prop still controls text size and spacing.

```astro
<NativeSelect aria-label="Preferred colors" multiple htmlSize={5}>...</NativeSelect>
```

Run `npx starwind@latest update native-select` to get this update in Astro, React, Vue, or Svelte.
