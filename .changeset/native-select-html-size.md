---
"starwind": patch
---

NativeSelect has a new `htmlSize` prop that sets the native `size` attribute, the number of options the list shows at once. Before, NativeSelect used `size` only for its visual size (`sm`, `md`, `lg`), so there was no way to render a list box that shows several rows. The prop works the same in Astro, React, Vue, and Svelte.

```astro
<NativeSelect multiple htmlSize={5}>...</NativeSelect>
```

Run `starwind update native-select` to get the new prop.
