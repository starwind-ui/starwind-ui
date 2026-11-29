---
"starwind": patch
---

You can now translate more built-in screen-reader labels. The changes work the same in Astro, React, Vue, and Svelte.

- **Spinner** accepts `aria-label`. Before, the Spinner type did not allow it, and Svelte removed it. The default stays "Loading".
- **ComboboxClear** uses your `aria-label`. Before, "Clear selection" always replaced it.
- **ComboboxInput** takes a new `clearLabel` prop. It names the clear button that `showClear` adds. The default stays "Clear selection".
- **Toaster** takes a new `closeLabel` prop. It names the close button in the default toasts. The default stays "Close notification".
- **CarouselPrevious** and **CarouselNext** no longer render hidden "Previous slide" and "Next slide" text. The name still comes from `aria-label`.

```astro
<Toaster closeLabel="Benachrichtigung schließen" />
```

If a test finds CarouselPrevious or CarouselNext by its text, find it by role and name instead.

Run `starwind update spinner combobox toast carousel` to get these changes.
