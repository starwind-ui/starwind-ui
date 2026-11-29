---
"starwind": patch
---

The CLI now keeps every `catalog:` entry in your `package.json`. Before, `starwind init`, `add`, `update`, `primitives add`, `primitives update`, `migrate` and Pro installs could install a version such as `@starwind-ui/react@^1.6.0`. Your package manager then wrote that version over the `catalog:` entry, and your app left the shared catalog. Named catalogs such as `catalog:react` had the same problem. Init also keeps catalog entries for Astro, Tailwind and the Astro framework integrations.

For a catalog entry, the CLI reads the installed version instead, including a copy that a workspace keeps in a parent `node_modules` folder. Projects without catalogs work as before.

- When the version matches what the CLI needs, the CLI does nothing.
- When the version is too old or outside the supported range, the CLI skips the package install. For a Starwind package such as `@starwind-ui/react`, it also skips each component and Pro component whose requirement the version fails. An install also skips the components that depend on them. Their recorded versions stay the same. Other components still install or update. After the summary, the CLI lists the skipped components. `starwind migrate` stops before it changes anything.
- When the CLI cannot find an installed copy, for example with Yarn Plug'n'Play, it still adds or updates the components and asks you to check the catalog version.

If you see a catalog notice, set the version that it names in your catalog, run your package manager's install command, and then run the Starwind command again.
