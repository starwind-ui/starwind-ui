---
"starwind": patch
---

Fixed titles that use `font-heading` (Card, Dialog, Sheet, Alert, and Alert Dialog) getting no heading font. New Starwind stylesheets now define `--font-heading: var(--font-sans);`, so you can set a separate heading font by changing that token. Thanks to Luis Alaguna for the fix in PR #295.

Existing projects: add `--font-heading: var(--font-sans);` inside the `@theme inline` block of your Starwind CSS file.
