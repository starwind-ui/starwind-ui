---
"starwind": patch
---

You can now translate the built-in screen-reader labels in Dialog, Sheet, and Sidebar. The new props work the same in Astro, React, Vue, and Svelte.

- `DialogContent` and `SheetContent` take a `closeLabel` prop. It sets the name that screen readers announce for the close button. The defaults stay "Close dialog" and "Close sheet".
- `Sidebar` takes `closeLabel`, `mobileLabel`, and `mobileDescriptionLabel` for its mobile sheet. They set the close button name, the hidden title, and the hidden description. The defaults stay "Close sheet", "Sidebar", and "Mobile navigation sidebar".

```astro
<DialogContent closeLabel="Dialog schließen">...</DialogContent>
```

The Sheet close button, including the one in the Sidebar mobile sheet, now gets its name from `aria-label`. Before, a custom icon with its own name added that name to the button name.

The Dialog close button, the Sheet close button, and `SidebarTrigger` no longer render hidden text inside the button. If a test finds one of these buttons by its text, find it by role and name instead.

Run `starwind update dialog sheet sidebar` to get the new props.

Thanks to Luis Alaguna for starting this work in #296.
