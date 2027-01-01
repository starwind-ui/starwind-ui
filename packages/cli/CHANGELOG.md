# starwind

## 3.7.2

### Patch Changes

- In Astro, React, Vue, and Svelte, you can now press Tab to reach a wide Table and use the arrow keys to scroll it horizontally. Tables that fit their container add no extra tab stop.

  The scroll region uses a table caption or native label by default. Use `containerLabel` to give it a more specific name. Run `npx starwind@latest update table` to get the fix.

## 3.7.1

### Patch Changes

- Vue and Svelte Carousel now use your `aria-roledescription` on the carousel and on each slide. Before, the built-in values "carousel" and "slide" always replaced it, so you could not translate them. Astro and React already worked this way.
- The CLI now keeps every `catalog:` entry in your `package.json`. Before, `starwind init`, `add`, `update`, `primitives add`, `primitives update`, `migrate` and Pro installs could install a version such as `@starwind-ui/react@^1.6.0`. Your package manager then wrote that version over the `catalog:` entry, and your app left the shared catalog. Named catalogs such as `catalog:react` had the same problem. Init also keeps catalog entries for Astro, Tailwind and the Astro framework integrations.

  For a catalog entry, the CLI reads the installed version instead, including a copy that a workspace keeps in a parent `node_modules` folder. Projects without catalogs work as before.
  - When the version matches what the CLI needs, the CLI does nothing.
  - When the version is too old or outside the supported range, the CLI skips the package install. For a Starwind package such as `@starwind-ui/react`, it also skips each component and Pro component whose requirement the version fails. An install also skips the components that depend on them. Their recorded versions stay the same. Other components still install or update. After the summary, the CLI lists the skipped components. `starwind migrate` stops before it changes anything.
  - When the CLI cannot find an installed copy, for example with Yarn Plug'n'Play, it still adds or updates the components and asks you to check the catalog version.

  If you see a catalog notice, set the version that it names in your catalog, run your package manager's install command, and then run the Starwind command again.

- The CLI updates the process launcher it uses to run package managers and removes its dependency on `cross-spawn`. It also uses a patched `semver` version for package version checks.
- You can now translate the built-in screen-reader labels in Dialog, Sheet, and Sidebar. The new props work the same in Astro, React, Vue, and Svelte.
  - `DialogContent` and `SheetContent` take a `closeLabel` prop. It sets the name that screen readers announce for the close button. The defaults stay "Close dialog" and "Close sheet".
  - `Sidebar` takes `closeLabel`, `mobileLabel`, and `mobileDescriptionLabel` for its mobile sheet. They set the close button name, the hidden title, and the hidden description. The defaults stay "Close sheet", "Sidebar", and "Mobile navigation sidebar".

  ```astro
  <DialogContent closeLabel="Dialog schließen">...</DialogContent>
  ```

  The Sheet close button, including the one in the Sidebar mobile sheet, now gets its name from `aria-label`. Before, a custom icon with its own name added that name to the button name.

  The Dialog close button, the Sheet close button, and `SidebarTrigger` no longer render hidden text inside the button. If a test finds one of these buttons by its text, find it by role and name instead.

  Run `starwind update dialog sheet sidebar` to get the new props.

  Thanks to Luis Alaguna for starting this work in #296.

- You can now translate the text that a Color Picker announces to screen readers. The Color Picker Primitive Root (`ColorPickerRoot`) has ten new text props. Each one is optional and uses the English text when you do not set it.
  - `emptyLabel` sets the text for an empty color in the server-rendered markup. The default is "Empty". After the picker starts, the sliders announce the last color.
  - `areaRoleDescriptionLabel` sets the role description of the color area. The default is "2D Slider".
  - `hueLabel`, `saturationLabel`, `brightnessLabel`, `lightnessLabel`, `redLabel`, `greenLabel`, `blueLabel`, and `alphaLabel` set the channel names. The defaults are "Hue", "Saturation", and so on.

  The channel names go into the slider names, the value text such as "Farbton 180°", and the color description. Set `locale` to format the numbers for the same language.

  ```astro
  <ColorPickerRoot locale="de-DE" hueLabel="Farbton" alphaLabel="Deckkraft" />
  ```

  The props work the same in Astro, React, Vue, and Svelte. The props apply to the server-rendered markup and to the picker after it starts. When you change a prop in React, Vue, or Svelte, the picker updates the text. An `aria-label` that you pass to a slider input stays in place. In Astro, pass it through `input({ ariaLabel })`.

- You can now translate the built-in English text in the Styled Color Picker. Each new prop is optional and replaces one whole string. When you do not set it, the picker shows the same English text as before.
  - `openLabel` names the trigger. The default is "Open color picker". When you set `label`, the default uses it, so `label="Brand"` gives "Open brand picker". `openLabel` also names the open color editor, because the editor takes its name from the trigger.
  - `eyeDropperLabel` names the eyedropper button. The default is "Pick a color from the screen".
  - `swatchesLabel` names the group of suggested colors. The default is "Suggested colors".
  - `clearLabel` sets the text of the Clear button. The default is "Clear".
  - `formatLabel` names the format control. The default is "Color format".

  ColorPicker takes all five props. ColorPickerContent takes `eyeDropperLabel`, `swatchesLabel`, `clearLabel`, and `formatLabel`. ColorPickerInput takes `formatLabel`.

  ColorPicker also passes the Color Picker Primitive text props to the picker: `emptyLabel`, `areaRoleDescriptionLabel`, `hueLabel`, `saturationLabel`, `brightnessLabel`, `lightnessLabel`, `redLabel`, `greenLabel`, `blueLabel`, and `alphaLabel`.

  ```astro
  <ColorPicker
    locale="de-DE"
    label="Markenfarbe"
    openLabel="Farbwähler öffnen"
    clearLabel="Löschen"
    hueLabel="Farbton"
    alphaLabel="Deckkraft"
  />
  ```

  The props work the same in Astro, React, Vue, and Svelte.

  The accessible name of the Clear button in the default editor changes from "Clear color" to "Clear". The button now has no separate `aria-label`, so screen readers announce the text that people see.

  If a test finds this button by the name "Clear color", find it by role and the name "Clear" instead.

  The popup editor that ColorPicker renders no longer has an `aria-label` such as "Brand editor". Screen readers did not announce it, because the editor takes its name from the trigger. If a test finds the editor by that attribute, find it by the `dialog` role and the trigger name instead.

  Run `starwind update color-picker` to get these changes.

- Fixed titles that use `font-heading` (Card, Dialog, Sheet, Alert, and Alert Dialog) getting no heading font. New Starwind stylesheets now define `--font-heading: var(--font-sans);`, so you can set a separate heading font by changing that token. Thanks to Luis Alaguna for the fix in PR #295.

  Existing projects: add `--font-heading: var(--font-sans);` inside the `@theme inline` block of your Starwind CSS file.

- You can now translate more built-in screen-reader labels. The changes work the same in Astro, React, Vue, and Svelte.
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

- Select, Combobox, Menu, and Context Menu popups now stay on screen when their trigger is near the side of the screen, for example on a phone. The Styled Dropdown uses Menu, so it gets the same fix.

  On some Android phones, a Select with a long list opened partly off screen. The list did not switch to the other alignment, even when that alignment had room. Now it switches.

  When a popup does not fit with either alignment, it now moves along its trigger until it fits on screen. It stays next to the trigger and keeps its side. Before, part of the popup went off screen. Submenus work the same way.

- Use `htmlSize` to set how many options NativeSelect shows at once. A value of 2 or more displays a listbox. You can add `multiple` to let users select more than one option. Listboxes use the browser's natural height and hide the default dropdown chevron. The visual `size` prop still controls text size and spacing.

  ```astro
  <NativeSelect aria-label="Preferred colors" multiple htmlSize={5}>...</NativeSelect>
  ```

  Run `npx starwind@latest update native-select` to get this update in Astro, React, Vue, or Svelte.

- Dialog and Sheet backdrops now match the visible height on mobile as the browser toolbar appears or hides. Before, the backdrop could extend below the visible area while the toolbar was open. The fix applies to Astro, React, Vue, and Svelte.

  Run `npx starwind@latest update dialog sheet` to update your copied components.

- Astro Tabs now put `role="tablist"`, `role="tab"` and `role="tabpanel"` in the server HTML. The Tabs Indicator gets `role="presentation"`. Before this update, Astro Tabs got these roles only when the Tabs script started in the browser.

  Progress now puts `aria-valuemin`, `aria-valuemax` and `aria-valuenow` in the server HTML in Astro, React, Vue and Svelte. A screen reader can read the progress value before the page script runs. When `value` is `null` (an indeterminate Progress), the HTML has no `aria-valuenow`. The server values are the same values that Progress sets when its script starts. If `min` is larger than `max`, Progress swaps them, and it keeps the value between the two limits.

## 3.7.0

### Minor Changes

- `starwind add chart` now installs the Chart component at version 1.0.0. To copy the Chart Primitive source into your project, run `starwind primitives add chart`. Chart gives you shadcn-style parts in Astro, React, Vue and Svelte. Put `ChartBar`, `ChartLine`, `ChartArea`, `ChartPie`, `ChartRadar` or `ChartRadialBar` inside `ChartContainer` with your data and a `ChartConfig` for series labels and colors. A radar chart also needs `ChartPolarAngleAxis` for its categories. Without `ChartXAxis`, a bar, line or area chart takes its categories from the first text or date field in your data and shows no x-axis labels. Other parts are optional: add `ChartXAxis`, `ChartYAxis`, `ChartGrid`, `ChartTooltip` and `ChartLegend` as you need them. The parts also take the props of common shadcn/ui examples, such as `label` for values on the bars, `ChartLinearGradient` for gradient fills, four corner radii for stacked bars, `stackOffset="expand"` and `cursor={false}`:

  ```astro
  <ChartContainer config={chartConfig} data={chartData}>
    <ChartGrid vertical={false} />
    <ChartXAxis dataKey="month" tickFormatter={{ maxLength: 3 }} />
    <ChartBar dataKey="desktop" radius={4} />
    <ChartLegend />
  </ChartContainer>
  ```

  For a chart that the parts cannot draw, pass a TanStack Charts chart module to the `chart` prop of `ChartContainer`. The command also installs `@tanstack/charts` and adds any missing chart color tokens to your CSS file. If it cannot edit that file, it prints the token block for you to paste.

- Starwind Pro now works in Svelte projects. `starwind init`, `starwind setup`, and `starwind add` accept Pro in Vite Svelte, SvelteKit, and Astro with Svelte, as they do in React and Vue projects.

### Patch Changes

- AspectRatio now renders one element with a native CSS aspect ratio in Astro, React, Vue, and Svelte. The default ratio remains square. Classes, styles, attributes and refs now reach the element that controls the ratio. Tall in-flow content can grow beyond the preferred ratio.

  Update copied component files and replace `aspect-ratio-wrapper` selectors and `aspectRatioWrapper` imports with `aspect-ratio` and `aspectRatio`. Review width, padding and border placement. See the [migration guide](https://github.com/starwind-ui/starwind-ui/blob/main/docs/migrations/aspect-ratio-single-element.md) for examples.

  In React, the `as` element now sets the accepted props, so `as="img"` takes `src` and `as="a"` takes `href`. Svelte AspectRatio gets the same types. If a React wrapper types its props with `ComponentProps<typeof AspectRatio>`, use `AspectRatioProps` instead. In Svelte, if you spread typed props next to an `as` that is not `div`, type them as `AspectRatioProps<"tag">`, for example `AspectRatioProps<"img">`.

- Installs now work at the root of a pnpm workspace that has more than one package. Before, each `starwind` command that installs packages, for example `init`, `add`, `update`, `setup` and `primitives add`, failed there with `ERR_PNPM_ADDING_TO_ROOT`. The packages now go into the root `package.json`, and the install command that the CLI prints includes the `-w` flag. Inside a workspace package, the packages still go into that package. npm, Yarn and Bun commands do not change.
- When `starwind add` installs Sidebar, it now adds any missing sidebar color tokens to your CSS file, as it does for the chart tokens when it installs Chart. Before, a stylesheet from an older setup without these tokens gave the Sidebar no colors. The command adds only the missing `--sidebar-*` and `--color-sidebar-*` tokens and keeps the values that you set. If your `:root` already sets some sidebar colors, it adds no dark mode values, so your colors stay in dark mode. If it cannot edit the file, it prints the token block for you to paste.
- The CLI now treats Vue and Svelte as stable. The help text no longer calls them beta, and Vue and Svelte components ask for a caret range of the adapter package, for example `^1.6.0`, in place of an exact beta version.

  `starwind init` in a Vue project now checks the Vue version. Below 3.5.21, it asks to upgrade Vue and installs the upgrade together with the Vue adapter.

  `starwind init` in a SvelteKit project now installs `tailwindcss`, `@tailwindcss/vite`, `tw-animate-css` and `@tailwindcss/forms` as dev dependencies. With pnpm and npm, it moves these packages out of `dependencies` when they are there. With Yarn and Bun, it prints a warning that tells you to move them. SvelteKit 3 with adapter-node 6 fails to build when these packages are in `dependencies`.

  If an older CLI set up your SvelteKit 3 project, move `tailwindcss`, `@tailwindcss/vite`, `tw-animate-css` and `@tailwindcss/forms` from `dependencies` to `devDependencies` by hand. `starwind init` does not change a project that is already set up.

- A click during a popup's close animation now goes to the page below the popup. Before, the closing popup caught the click until it was hidden, so a quick click on a trigger or button under it did nothing. Buttons and links inside the closing popup also let the click through, even when they set their own `pointer-events`. This applies to Popover, Color Picker, Tooltip, Preview Card (Styled Hover Card), Menu (Styled Dropdown), Context Menu, Select, Combobox, Navigation Menu, and Styled Sidebar tooltips. When you close a Popover, Menu, Context Menu or Select with focus inside it, or a Navigation Menu with Escape, focus goes back to the trigger as the close starts. The closing popup takes no keyboard input until it hides. A popup that opens again during its close animation takes clicks again at once. An `inert` attribute that your app sets on the popup or its positioner stays as you set it. An optional Popover or Preview Card backdrop still covers the page until it is hidden.

  If an end-to-end test types into a popup right after it closes the popup, change the test to open the popup again before it types.

- Color Picker in a popup now stays open when you press Escape to cancel an edit. Before, if you typed in the value input or a channel input and then pressed Escape, the input went back to the current color and the popup also closed. Now the first Escape only restores the input, and focus stays in it. Press Escape again to close the popup.

  An inline Color Picker inside a Dialog no longer blocks Escape. Before, pressing Escape in its value input or a channel input kept the Dialog open even with nothing to cancel. Now Escape closes the Dialog when the input holds no edit.

- Primitive parts now print the same attributes in Astro, React, Vue and Svelte. If your CSS or tests select these attributes, check the changes below.
  - A `data-default-*` attribute now shows only the `default*` prop that the part got when it mounted. It no longer follows the current value. For example, a Toggle with both `pressed` and `defaultPressed` now prints `data-default-pressed` in Astro, React and Vue, and Menu checkbox and radio items keep their first marker after the user changes them.
  - In Svelte, Popover, Menu, Context Menu, Select and Combobox take these attributes from their `default*` props, and they leave out `data-open-on-hover` and `data-close-on-click` when the value is `false`.
  - In Vue and Svelte, Menu prints `data-open-on-hover="true"` in place of an empty value. A presence selector such as `[data-open-on-hover]` still matches.
  - In Svelte, the server HTML of Navigation Menu, Select and Combobox now matches the other frameworks. Navigation Menu Root prints `data-default-value`. An enabled Select Trigger leaves out `aria-disabled` until it mounts. A disabled Combobox Trigger and Clear print `aria-disabled="true"`, and the Combobox Trigger prints `data-state`.
  - In Svelte, Field parts no longer print a default `data-slot`. If your selectors use it, pass `data-slot` to the part. `Form.Root` prints its validation timing attributes only when you set the matching props.
  - In Svelte, Avatar `onLoadingStatusChange` now runs before listeners on ancestor elements, as in the other frameworks.

- Input and Textarea no longer show the browser's default outline on top of the Starwind focus ring when focused. Before, some browsers drew both rings around the field. The same fix applies in Astro, React, Vue, and Svelte. Run `starwind update input textarea` to get it.
- Slider, Input OTP, and Color Picker now show a value that the parent sets after the first render. This applies when `value` starts as `undefined` and gets a value later. Before, React and Vue ignored that value. An in-range value does not fire a change callback, a change event, or a model update. If the Runtime corrects the value, for example a Slider value above `max`, Vue `v-model` and Svelte `bind:value` receive the corrected value, so your state matches what the user sees.

  After that late value, a one-way parent that renders again with the same old value no longer undoes the user's last change. This also fixes Svelte Slider, where a later render undid a key press.

  Svelte Color Picker now compares colors by value. A new color object with the same color, for example from `parseColor()` on each render, no longer resets the picker.

  Vue Slider no longer sends an old value to `v-model` after the parent sets a new one.

  React Input OTP with a parent-held `value` now goes back to the parent value when the parent refuses a change. Before, the refused text stayed in the input and in form data.

- Internal cleanup in the installable component files. Unused imports, variables and helpers are gone. Type-only imports use `import type`, and imports follow one sort order in Astro, React and Vue files and in Svelte `index.ts` files. Svelte components use shorthand prop bindings. This cleanup does not change behavior or the public API.
- Escape on a submenu trigger now closes only the open submenu in Menu, Dropdown, and Context Menu. Before, when you opened a submenu with the pointer and pressed Escape, the whole menu closed. Focus now stays on the submenu trigger. Press Escape again to close the menu.
- Tooltip and Navigation Menu now stay on screen when their trigger is at the edge of the screen, for example on a phone. Before, the popup kept its alignment, so part of it went off screen. Now the popup moves along its trigger until it is inside the viewport padding. It stays next to the trigger and keeps its side. This also applies to Styled Sidebar tooltips.

  The Styled Tooltip arrow now points at the center of the trigger for every `align` value. It stays inside the popup and away from its rounded corners. When the trigger is too narrow or partly off screen, the arrow points at the nearest part of the trigger that it can reach.

  The Primitive Tooltip arrow and the Primitive Navigation Menu arrow get the same placement when the arrow has a width and a height. The positioner sets `--sw-floating-arrow-x` for a top or bottom side and `--sw-floating-arrow-y` for a left or right side. Each value is the distance from the left or top edge of the popup to the same edge of the arrow, in RTL too. To use it, position a custom arrow absolutely inside the popup, set `left: var(--sw-floating-arrow-x)` or `top: var(--sw-floating-arrow-y)`, and remove any centering transform on that axis.

  Styled Navigation Menu content with no set width now takes the width of its links. Before, it filled the full width of the screen. This content is never wider than the screen minus 2rem. To set a width, add a width class to `NavigationMenuContent`.

- Fixed Popover in React and Vue when the Popup mounts after the Root. Before, the trigger did not open it. A Popup that you hide and show again, or replace with a new `key`, also opens again.

  An open Popup that unmounts now leaves the Root closed and removes the scroll lock. When it mounts again, it opens without a change event.

  In React, a standalone `defaultOpen` Popover with no Portal no longer throws when it mounts.

- Escape in a Select or Combobox inside a Popover now closes only that inner list. Before, when focus was on the inner trigger or input, the same Escape also closed the Popover. In React, Vue, and Svelte, this closed the whole Color Picker popup when you pressed Escape on its open format list. Press Escape again to close the Popover.
- `starwind add` and `starwind update` now install the RTL-aware Styled components. New stylesheet setup includes scoped `rtl` and `ltr` variants. Use `starwind update` to review copied Styled components. Use `starwind primitives update --all` to update vendored Primitive files with the matching Runtime package.

  Styled Dropdown and Context Menu submenus now open toward the reading end when there is room. In RTL they open on the left, and in LTR they open on the right. Near a screen edge, a submenu can still flip to the other side. A `side` that you set keeps its meaning. Styled Progress fills from the right in RTL.

  `starwind init` and `starwind setup` now install `tailwind-merge` `^3.7.0` for Astro, React, Vue, and Svelte. Vue and Svelte setup did not install it before, although their Styled components import it. `starwind add` and `starwind update` raise an older `tailwind-merge` to `^3.7.0` when you add or update one of the 30 Styled components that changed for RTL. With an older version, a `px-*` class that you pass to one of these components does not replace its `ps-*` and `pe-*` padding.

  An existing stylesheet needs the two scoped variants only if your app puts LTR content inside an RTL page, or if your own `ltr:` classes must work inside an RTL area. A page with one direction works without them, and so do RTL sections inside an LTR page. To add them, follow the [RTL guide](https://starwind.dev/docs/getting-started/rtl/), and review your own custom variant definitions first. The variants need no change to your Vite config, and Vite 8 production builds give the same result as dev.

  The component styles read the `dir` attribute. When the text direction of a control is different from the page, set `dir="rtl"` or `dir="ltr"` on the control or its container. The guide explains the `dir="auto"` rules and the edge cases of stock Tailwind `ltr:`.

- Combobox, Select, Menu (Styled Dropdown) and Context Menu now close when you press Tab right after the click that opened them. Before, a fast Tab after the click moved focus out of the popup, but the popup stayed open.

  In React and Vue, a Navigation Menu with a `defaultValue` no longer opens again after the user closes it and a prop on its Root changes.

  In a Menu or Context Menu radio group with no `value` or `defaultValue`, an explicit `aria-checked` on a radio item now decides its first state. Before, an item with `aria-checked="false"` and `defaultChecked` could take the group value from a later checked item.

- Skeleton no longer pulses for people who turn on "reduce motion" in their system settings. The placeholder stays visible and still. The same fix applies in Astro, React, Vue, and Svelte. Run `starwind update skeleton` to get it.
- The Vue and Svelte Styled Spinner now announces its loading status to screen readers, as in Astro and React. Before, the icon hid the status.

  The Styled Pagination Ellipsis is now hidden from screen readers in Astro, React, Vue and Svelte, with `aria-hidden="true"`.

  In Vue, the Styled Pagination Next and Previous parts now accept your own `aria-label`, and Pagination Link accepts your own `aria-current`. Before, the default value replaced yours.

- The Svelte Styled `TooltipTrigger` with text content now has the same classes as in React and Vue. A Svelte `TooltipTrigger` without a `child` snippet no longer adds `inline-flex`. To use your own element as the trigger, use the `child` snippet. To keep the old layout on a text trigger, add `class="inline-flex"`.
- The Svelte Alert Dialog package export `getAlertDialogControlRefresh` is removed. It is replaced by `__useAlertDialogControl()`, the same helper name that React and Vue use. In Svelte, it returns an attachment that you spread on the control element.

  Copied Styled `AlertDialogAction.svelte` and `AlertDialogCancel.svelte` files from an older release import the removed export. When you update `@starwind-ui/svelte`, run `starwind update alert-dialog` in the same step. If you keep your own copies, change the import to `__useAlertDialogControl` and delete the old `createAttachmentKey` block. Call the helper once in the component script, then spread the result on the button. Keep the `data-sw-alert-dialog-close` attribute, because the dialog uses it to find the button that closes it:

  ```svelte
  <script lang="ts">
    const controlAttachment = __useAlertDialogControl();
  </script>

  <Button data-sw-alert-dialog-close {...controlAttachment}>Continue</Button>
  ```

- Svelte Input no longer clears the text that the user typed when the parent changes another prop, such as `class` or `disabled`. This happened when the Input had no `value` prop or used `bind:value`. `Field.Control` gets the same fix.
- Removed the snippet arguments that only Svelte passed to child content. These snippets now receive no arguments:
  - `children` on the Navigation Menu, Slider, Tabs, and Accordion roots.
  - `children` on `Tabs.Tab` and `Tabs.Panel`, which received `active`.
  - `children` on `Select.Value`, which received `label` and `value`.
  - `children` on the Styled `NavigationMenu` and `SelectValue`.

  If you read the root value from a snippet argument, use `bind:value` on the root instead.

  If you read `active` in a Tab or Panel snippet, style with the `data-state="active"` attribute, or compare the Tabs `bind:value` with the item value.

  If you read `label` or `value` in a `Select.Value` snippet, use `bind:value` on the Select root and find the label from that value. Leave `Select.Value` empty to show the selected label.

  Update copied Styled `NavigationMenu.svelte` and `SelectValue.svelte` files with `starwind update navigation-menu select`. The old files pass the removed arguments.

- The Svelte `SidebarContextValue` type no longer has `isMobile` or `setMobileOpen()`. It now has the same members as the React type.

  If you called `setMobileOpen()`, use `bind:mobileOpen` on `SidebarProvider` to open or close the mobile sidebar.

  If you read `isMobile`, use your own media query to know if the viewport is mobile, such as `matchMedia()` with the query you pass to `mobileQuery`.

- Vue Combobox now shows the item label in the input when the parent sets a value after the first render, with `v-model` or a one-way `value` prop. Before, the input stayed empty.
- Fixed Vue controls so that they match React:
  - `CollapsibleTrigger` with a bare `disabled` attribute is now disabled.
  - A disabled `PreviewCardTrigger` no longer runs your click listener.
  - With `asChild`, the Trigger and Close parts of Dialog, Alert Dialog, and Drawer, and `Select.Trigger`, now accept a child wrapped in one fragment or next to an empty `v-if`. Other `asChild` parts already accepted this.

  Tooltip, Menu, Navigation Menu, Popover, Combobox, Collapsible, Preview Card, and Sidebar now use the same `asChild` child handling. Their public API is unchanged. An invalid `asChild` child in these parts now gives one shorter error message.

- `@starwind-ui/vue` now needs Vue 3.5.21 or newer. Vue 3.5.0 to 3.5.20 throw an error when a hydrated component that renders a portal unmounts. The `vue` peer range is now `>=3.5.21`.

  If your project uses an older Vue 3.5 version, upgrade Vue in the same step as `@starwind-ui/vue`, for example `npm install @starwind-ui/vue vue@^3.5.21`. Copied Styled components and vendored Primitive files ask for the same Vue range.

- Removed the slot props that only Vue passed to child content. These default slots now receive no props:
  - The Tabs root, which passed `value` and `orientation`.
  - The Accordion root, which passed `value`.
  - `Tabs.Tab` and `Tabs.Panel`, which passed `active`.
  - `Select.Value` and the Styled `SelectValue`, which passed `label` and `value`.

  If you read `value` from a root slot, use `v-model` on the root instead.

  If you read `orientation` from the Tabs root slot, use the `orientation` prop that you pass, or the root's `data-orientation` attribute.

  If you read `active` in a Tab or Panel slot, style with the `data-state="active"` attribute, or compare the Tabs `v-model` with the item value.

  If you read `label` or `value` in a `Select.Value` slot, use `v-model` on the Select root and find the label from that value. Leave `Select.Value` empty to show the selected label.

  Update a copied Styled `SelectValue.vue` file with `starwind update select`.

- Vue and Svelte no longer export internal context keys and members that only the Primitive parts use. The public API now matches React.

  Vue:
  - `DialogContext`, `AlertDialogContext` and `DrawerContext` are removed.
  - `SelectContextValue` no longer has `element`, `mounted`, `requestRefresh()` or `registerPortal()`.
  - `ComboboxContextValue` no longer has `element`, `mounted` or `registerPortal()`.
  - `TabsContextValue` no longer has `refresh()`.

  Svelte:
  - `CheckboxGroupContext` and `CheckboxGroupContextValue` are removed from `@starwind-ui/svelte/checkbox` and from `@starwind-ui/svelte`. Use the checkbox group components to group checkboxes.
  - `SelectContextValue` no longer has `mounted`, `registerTrigger()` or `registerPortal()`.

  The state fields stay, for example `open`, `value` and `disabled`. If your code imports a removed key or calls a removed member, delete that code. The parts get these values from their Root.

- In Vue and Svelte, `useSidebarContext()` now returns `null` outside a `SidebarProvider`, as in React. Before, it threw an error. `Sidebar`, `SidebarTrigger`, `SidebarRail`, and `SidebarMenuButton` now render outside a Provider in the expanded state, with `aria-expanded="false"` on the trigger and rail.

  If you call `useSidebarContext()`, check for `null` before you read its fields.

## 3.6.0

### Minor Changes

- `starwind init --framework svelte` in an Astro project now installs and configures `@astrojs/svelte` for you. Before, it stopped and asked you to set up the integration first. The CLI picks the `@astrojs/svelte` version that matches Astro 5, 6, or 7, and adds `svelte` if the project does not have it.

  On Astro 5, `@astrojs/svelte` needs TypeScript in the `^5` range. If your project uses another TypeScript version, `init` stops and tells you to change TypeScript, upgrade Astro, or configure the integration yourself.

  `init` no longer requires `src/layouts/Layout.astro` or `src/layouts/BaseLayout.astro` for Svelte in Astro. Without a named layout, it connects the stylesheet through a page, or tells you which import to add by hand.

- `starwind init` now works on a new SvelteKit 3 project, and on a recent SvelteKit 2 project with no `svelte.config` file. It reads `files.routes` from the `sveltekit()` plugin options. Older SvelteKit 2 projects with a config file keep working.

  `starwind init` now adds the theme script to Vite Vue and Vite Svelte projects, as it does for Vite React. A saved dark theme applies before the first paint.

  `starwind init` now adds the `@` alias to the Vite config and `tsconfig` of a Vite Svelte project.

- The CLI now works without a network connection through the new `@starwind-ui/offline` kit, in
  beta. Install the kit once while you are online with
  `npm install --global @starwind-ui/offline@beta`. Then run
  `starwind-offline init` or `starwind-offline add <component>` with the same options as `starwind`.
  The kit installs packages through your project's own package manager: npm, pnpm, or Yarn 2 or
  later.
  Your lockfile keeps the public npm registry URLs, so later online installs work as usual.

  Install your project's own dependencies, such as Astro, before you work offline. Starwind Pro and
  remote registries still need a network connection.

### Patch Changes

- Fixed Astro components ignoring an attribute that you set when the component already sets the same attribute. For example, your `role` or `aria-label` lost to the component's default, because the browser keeps the first copy of a repeated attribute. Your value now wins, as it does in React.

  Styled Combobox Input Group in Astro now renders `data-slot="combobox-input-group"`, as it does in React.

- Astro Primitive Dialog, Alert Dialog, and Drawer `Trigger` and `Close` parts now accept `asChild`, so you can use your own button inside them. Before, a button child inside one of these parts made a control that did nothing.

  Astro `TooltipTrigger` with plain text and `asChild` now renders a button, so keyboard users can focus it. The Styled `TooltipTrigger` uses `asChild` by default, so this also fixes plain text in the Styled component.

- Astro `Textarea` and `InputGroupTextarea` now show `defaultValue` and `value` as the text in the field. Before, the field was empty. A form reset puts this text back.
- Fixed `starwind init` for Vue on Astro 5 and Astro 6. The CLI installed the newest `@astrojs/vue`, which needs Astro 7, and npm stopped with an `ERESOLVE` error. The CLI now picks the `@astrojs/vue` version that matches your Astro major.

  Fixed `starwind init` on Astro 5 projects with a low declared range such as `"astro": "^5.0.0"` and a current Astro installed. The CLI wrote `experimental.svg`, and `astro build` then failed. The CLI now reads the installed Astro version. This also applies to Svelte on Astro.

- Combobox now closes when focus leaves it. Before, the list stayed open after you typed and pressed Tab or Shift+Tab. The list stays open while focus moves between the input, the trigger, and the clear button, and it closes when focus moves past them. Pressing the trigger, the clear button, or another part of the input group keeps focus in the input in every browser, including Safari.

  This close uses the new `focus-out` reason. Call `cancel()` in `onOpenChange` to keep the list open. Focus then goes back to the input. Text you typed but did not pick goes back to the previous text, as it does after Escape or a press outside the list.

  When your code controls the Combobox `value` and keeps it without calling `cancel()`, the input text now shows the label of the value you kept. Before, the input kept the label of the item that was pressed. The text change that restores the input uses the `imperative-action` reason.

- Fixed a Combobox that has more than one `ComboboxClear`. Before, only the first one worked. Pressing another one did not clear the selection or the text, and inside the input group it opened the list. Now every `ComboboxClear` clears the selection and the text, and each one shows the disabled state.
- Fixed a Combobox that has a `ComboboxTrigger` you added yourself. Styled `ComboboxInput` already renders its own trigger, and only that first trigger worked. Pressing your trigger a second time did not close the list, and outside the input group your trigger did nothing. Now every trigger opens and closes the list, and each one shows the open and disabled state.
- React `Select` and `Combobox` inside a `Field` with a `name` now send their value when the form submits. Before, the form often left the value out, because React removed the name from the hidden input each time it rendered. React `Input OTP` gets the same fix.

  React `Select` and `Combobox` inside a `Field` now call `onValueChange`, `onOpenChange`, and `onInputValueChange`, and they follow a parent that holds `value`. Before, these callbacks did not run. The parent kept the old value while the control showed the new one, and the form sent the old one.

  Astro `Checkbox` and `Switch` inside a `Field` now clear when the form resets. Before, they stayed checked.

  A `name` on the control now wins over the `name` on its `Field`, in all frameworks. For example, `<Field name="fruit"><Select name="own">` submits `own`. Before, the `Field` name usually won. If you set different names on a `Field` and its control, and your server reads the `Field` name, remove the `name` from the control.

- Fixed a Navigation Menu panel that flashed and closed when you moved the mouse to a trigger and clicked it. Hover opened the panel first, and the click then closed it. Now a click that starts within 500 ms after hover opened the panel keeps it open. A second click, a later click, the keyboard, and touch still close it.
- React `Select` and `Combobox` now show the selected label when your own component renders the items. Before, a `Select` pick went back to the placeholder, and a `Combobox` value from a parent or from `defaultValue` showed no text.

  To find a label, a closed list renders its items once, hidden, and removes them before the browser paints. Effects in your item component run during that render. This happens once for each value, and only when the root's own `children` do not show the item. If your items load later, a value has no label until someone opens the list and picks an item.

  React `Combobox` also keeps `data-value` on the root when a parent changes the value while the list is closed. Before, the attribute went away after the first use of the Combobox.

- Combobox now sends its events in the same order in Astro, React, Vue, and Svelte. Pressing an item gives the value change, then the input text change with the `item-press` reason, then the open change. Clearing gives the value change, then the input text change to `""` with the `clear` reason. You can cancel the input text change in every framework.

  When you cancel a typed change, the input text goes back to the previous text. This now also works in Astro.

  When your code controls `inputValue`, typing in the middle of the text now keeps the caret where it is. Before, the caret moved to the end after each key. Text that your code does not accept still goes back to your value.

  React `Combobox` now opens on the first focus of its input, as it does in Astro, Vue, and Svelte.

  Styled `ComboboxClear` with `asChild` now uses your child as the button. Before, the default icon made a button inside a button in Vue and React, and a hydration mismatch in Nuxt. Add your own icon to the child if you want one.

  A form reset now keeps a value that your code controls, and the input text follows that value.

  If you use Runtime directly and your items render only when the list opens, pass the new `resolveValueText` option to `createCombobox`. It returns the label for a selected value whose item is not rendered.

- Fixed triggers on links and spans that stayed disabled when a framework wrote `disabled="false"`. This affected Tooltip, Hover Card, Popover, Menu, Context Menu, Toggle, Toggle Group, and Theme Toggle. On a native form control, any `disabled` attribute still disables it.
- Popover, Navigation Menu, and non-modal Dialog no longer take focus back when you have moved on. Before, if you moved to another control while the popup was closing, focus jumped back to the old trigger when the closing animation ended. This also closed a Combobox that you had just opened. Focus now goes back to the trigger only when it is still inside the popup or no control has focus.

  Popover also keeps focus on a field that you press outside the popup. Before, focus went to the Popover trigger when the closing animation ended.

  Pressing the trigger of an open Select in Safari now closes the list. Before, the list closed and opened again.

- Fixed Input writing an unchanged value back into the field. In some browsers this moved the caret or ended an IME composition.

  Vue Input now keeps the caret during a normal edit, puts the old text back when the parent refuses a change, and follows a `v-model` that starts as `undefined`.

- Fixed a blank Select trigger in Astro and Vue when `Select.Value` has its own content and no `placeholder`. For example, `<Select.Value>Astro</Select.Value>` now shows "Astro" until a value is chosen, and shows it again when the value clears. React already did this. This also works when the Select starts with a value and clears later.

  Fixed React Select showing the placeholder after a parent refused a pick. The trigger now keeps the label of the parent value, as it does in Vue and Svelte.

- Svelte components now follow a parent value the same way React and Vue do. If you pass a defined value when the component mounts, your state owns that value while the component stays mounted. This applies to `open`, `value`, `checked`, and the other model props on Accordion, Alert Dialog, Checkbox, Checkbox Group, Collapsible, Color Picker, Combobox, Context Menu, Dialog, Drawer, Field, Input, Input OTP, Menu, Navigation Menu, Popover, Hover Card, Radio, Radio Group, Select, Sidebar, Slider, Switch, Tabs, Toggle, Toggle Group, and Tooltip. A form reset keeps your value. If you pass `undefined` at mount, the component keeps its own state, and a form reset returns it to its default.

  If you pass a one-way prop such as `open={open}` and expect the component to change on its own, use `bind:open={open}` or update your state in the change callback. `bind:` keeps working with no change.

  Checkbox Group, Toggle Group, Accordion, and Input now follow `push()` and `splice()` on a `$state` array, through `bind:value` or `value`.

  If a prop starts as `undefined` and gets a value later, the component keeps its own state and applies the new value when it arrives. Edits made after that stay until your state sets another value. Before, each Input edit went back to the supplied value, and a Combobox or Sidebar went back to that value when another model on the same component changed, such as `bind:open`.

  A Combobox that gets its props through a spread, such as `{...props}`, now shows the new label when your state changes `value`. Before, the text field kept the old label while the form sent the new value.

  Fixed a bound Slider that reset to 0. The first render of Navigation Menu now follows the initial value.

- Fixed several Svelte components so that they match React and Vue:
  - Tooltip now opens on a native link or span.
  - `Combobox.Root` now renders option attributes such as `data-modal` and `data-filter-mode`, and its first render shows the open state.
  - The Primitive `Combobox.Clear` no longer adds an English `aria-label`. Set your own label.
  - Textarea and Input Group Textarea now keep your value after a form reset. Before, the field went blank and `bind:value` received `""`. A Textarea with `defaultValue` still resets to that default.
  - Color Picker with `formats` and no `format` now starts on the first listed format. Before, it added a HEX option to the list.
  - The Scroll Area viewport no longer adds `!important` to its `overflow` style, so your own `style="overflow: hidden !important"` on the viewport now applies.
  - `Menu.Item` and `Menu.LinkItem` render `data-close-on-click` only when you change the default. If your CSS or tests read `data-close-on-click="true"` on a default `Menu.Item`, update them.

- Removed Svelte APIs that no other framework has:
  - Select no longer exports `show`, `close`, or `updatePosition`.
  - The `children` snippet on Alert Dialog, Collapsible, Context Menu, Dialog, Drawer, Menu, Popover, Hover Card, and Tooltip roots no longer receives `open`.
  - Primitive `Sidebar.MenuButton` no longer takes `href`.
  - Navigation Menu `Popup` no longer takes `side` or `align`.

  If you use one of these, update your code. Use `bind:open` or `bind:value` in place of the Select methods and the snippet `open` argument. Use the `child` snippet to render a link from `Sidebar.MenuButton`. Styled `SidebarMenuButton` keeps `href`. Move `side` and `align` to Navigation Menu `Positioner`.

- Svelte Tooltip, Popover, and Navigation Menu triggers now accept a link in `child`. These triggers already worked on a link, but they warned in development, type checks rejected the link, and `ref` did not run. Now the warning is gone and `ref` receives the link. Use the new `TriggerChildPayload` type for your snippet. Snippets typed with `ButtonChildPayload` keep working.

  Svelte `Menu.Trigger`, `Select.Trigger`, `Combobox.Trigger`, and `Combobox.Clear` still need a button in `child`. With another element, these controls do nothing. They now log a console error in production as well as in development, so you can find the cause.

- Removed the undocumented `open`, `close`, `updatePosition`, `getValue`, and `setValue` methods from the template refs of the Vue Menu, Context Menu, Select, Combobox, and Navigation Menu roots. These refs now expose only `element`.

  If you call one of these methods through a template ref, use `v-model` on the root instead. For example, put `v-model:open="open"` on the root and change `menu.value.open()` to `open.value = true`.

- Vue `Slider.Thumb` now accepts `inputRef`, as it does in React and Svelte. Pass a function to receive the hidden range input.
- Fixed several Vue components so that they match React:
  - A Boolean prop that you leave out of a Styled component no longer becomes `false`. The default of the underlying component applies instead.
  - `v-model` now works on Textarea, Native Select, and Input Group Textarea. It waits until IME composition ends, as native `v-model` does.
  - Textarea and Input Group Textarea keep a `v-model` value after a form reset, and they accept `default-value`. With both `v-model` and `default-value`, a reset puts the default into the field and the model, as in Svelte.
  - `Close` parts and `Select.Trigger` with `asChild` now accept a component as the child.
  - Styled `ComboboxTrigger` and `ComboboxClear` with `asChild` accept a child.
  - Styled `TooltipTrigger` with text now renders a working trigger.
  - Tooltip now opens on a native link or span. Collapsible link triggers no longer get `disabled="false"`.
  - Color Picker with `formats` and no `format` now starts on the first listed format. Before, the format selector was blank.
  - Navigation Menu now moves keyboard focus into its content when you use `v-model`.
  - Styled `SelectTrigger` renders `data-size`, and `FieldSeparator` renders `data-content`.
  - `SidebarMenuButton` with `tooltip` keeps `data-slot="sidebar-menu-button"`.
  - `CarouselNext`, `CarouselPrevious`, and `SidebarRail` keep your `aria-label`.
  - `Combobox.Icon` now has `aria-hidden`.

- Fixed Tooltip and Hover Card in Vue and Svelte staying hidden when their popup is replaced while open, for example when the `key` on the content changes.

## 3.5.0

### Minor Changes

- You can now choose Bun with `--package-manager bun` or `-m bun` on `add`, `update`, `migrate`, `primitives add`, `primitives update`, and `setup`. These commands could already detect Bun from a project's lockfile, but they rejected it as an option.
- `starwind update` and `starwind primitives update` now offer to update `@starwind-ui/runtime` if it's in your `package.json` and out of date. Before, it could stay on an older version than your other Starwind packages. Any other Starwind package that is out of date gets updated with it. Use `--yes` to skip the question, or `--dry-run` to see what would change. If you accept and the install fails, the command exits with an error.

  You won't see this offer if `@starwind-ui/runtime` isn't in your `package.json`, or if your project uses a custom component registry. The CLI also leaves it alone if you set its version with `workspace:`, `catalog:`, a tag such as `latest`, or `*`.

### Patch Changes

- Updated the CLI to zod 4.6.7 to fix a high-severity security advisory. Before, validating a very large array could make zod run out of memory. You don't need to change anything.
- Fixed the CLI installing packages with npm in Bun projects. It did not recognize `bun.lock`, the lockfile Bun creates by default since version 1.2. The CLI now uses Bun when it finds `bun.lock` or the older `bun.lockb`. In a project with no lockfile, it also now uses Bun when you run the CLI through Bun.
- Fixed Vue and Svelte projects saving loose Starwind package versions. With npm, the CLI saved `@starwind-ui/vue@0.3.0` as `^0.3.0`. It now saves the exact version with every supported package manager. Ranges for other packages stay as ranges.

  Vue and Svelte components and Primitives that need `@starwind-ui/runtime` now install the same exact Runtime version as their `@starwind-ui/vue` or `@starwind-ui/svelte` package. Before, a later Runtime release could install a second copy of Runtime beside the copy that this package uses.

  If your `package.json` lists one of these packages with a range such as `^1.4.0`, or with a version newer than the one the CLI expects, the next `add` or `update` command that needs the package replaces it with the exact version.

## 3.4.1

### Patch Changes

- In Astro, a Sidebar that starts collapsed no longer opens for a moment when the page loads. Before, a `SidebarProvider` with `defaultOpen={false}` showed the full sidebar first and then animated it closed, so the page content moved. Now the Sidebar is collapsed from the first paint, and the content stays in place. This also works with `collapsible="offcanvas"`.

  The Astro Sidebar and SidebarProvider no longer put the same attribute on an element two times. For example, the Sidebar had two `data-state` attributes.

  Render the Sidebar inside its `SidebarProvider` slot. If you render it before the provider, for example with `Astro.slots.render`, it can show the wrong state until the page script runs.

  If one page has more than one `SidebarProvider` with different `defaultOpen` values, a Sidebar can still show open until the page script runs.

  A state that `persistOpen` saved still loads when the page script runs. To show the saved state on first paint, read the cookie on the server in a page that renders on demand, and pass it to `defaultOpen`:

  ```astro
  ---
  const savedOpen = Astro.cookies.get("starwind-sidebar-open")?.value;
  ---

  <SidebarProvider defaultOpen={savedOpen !== "false"} persistOpen persistenceStorage="cookie">
    <!-- Sidebar and page content -->
  </SidebarProvider>
  ```

- Checkbox now shows a clear mixed state. When you set `indeterminate`, the box fills with the variant color and shows a minus icon. Before, the default variant looked unchecked in light mode, and the other variants showed only a faint check.

  A Switch now gets its name from a `<label for>` that points at its `id`. Before, a Switch without a `label` or `aria-label` prop was always read as "switch", and screen readers ignored the label next to it. The Switch no longer uses "switch" as a fallback name.

  If a Switch has no visible label, give it a `label` prop, an `aria-label`, or a `<label for>` that points at its `id`. Without one of these, screen readers do not announce a name for it.

- A Combobox with `required` now stops a plain HTML form from submitting when no option is selected. Before, the empty form submitted and no message showed. Now the browser shows its message and puts focus in the Combobox input. The list stays closed so it does not cover the message.

  A Combobox without `required` still lets the Enter key submit the form as before.

- Dropzone now tells you when it does not keep a dropped file. Before, if you dropped a PDF on a Dropzone with `accept="image/*"`, nothing happened and no event fired. Now Dropzone rejects dropped files that do not match `accept`. A Dropzone without `multiple` keeps one file and rejects the other dropped files.
  - To get the rejected files, listen for the `starwind:files-reject` event on the Dropzone. In React and Svelte, use `onFilesReject`. In Vue, use `@files-reject`. The event gives you the rejected `files` and the drop `event`.
  - When Dropzone keeps none of the dropped files, the styled Dropzone shows an error border and the root gets a `data-rejected` attribute. The error clears on the next accepted drop, file picker choice, `setFiles` call, or form reset. When a drop keeps some of the files, the event fires but the error border does not show.

  Screen readers do not announce a rejected drop. To tell screen reader users, show a message in a live region when the reject event fires.

- Form now lets a submit button with `formnovalidate` skip validation. For example, a "Save draft" button with `formnovalidate` submits the form while required fields are still empty. Your `onSubmit` handler runs, and `submitter` is that button. If you do not use `onSubmit`, the browser submits the form. When a draft submit starts while a normal submit waits for an async check, only the draft submit runs, so `onSubmit` runs one time. Other submit buttons in the form still validate. A `novalidate` attribute on the form does not turn off Form validation.

  Errors that you show with `validate()` now go away when the user fixes the field. This works for `validate({ names, reveal: true })` and for errors that you show with `errorVisibility="manual"`. These fields now check again on the `revalidationTiming` schedule, the same as after a submit. This helps a multi-step form that checks one step when the user clicks "Next". `resetValidation()` and a form reset put the fields back on the `validationTiming` schedule.

  An async field check, such as a username lookup, no longer gets lost when the user edits another field before the check finishes.

- A Select with `required` now stops a plain HTML form from submitting when no option is selected. Before, the empty form submitted. Now the browser shows its message next to the Select and puts focus on the Select button. A Select without `required` still lets the Enter key submit the form as before.

  In a Starwind Form, a required Select or Radio Group can be the first field with an error. On submit, or when you call `form.validate({ focus: true })`, focus now goes to the Select button or to a radio, and the page scrolls to it. Before, focus did not go to any control that the user could see. A Radio Group puts focus on its checked radio when one is checked.

  In Astro, a required Checkbox or Radio in a plain HTML form now shows the browser message and gets focus. Before, the form did not submit, and no message showed. In all frameworks, when the browser flags a Checkbox, Radio, or Switch as invalid, focus now goes to the control that the user sees.

  Checkbox and Radio now get their name from a `<label for="...">` that points at their `id`. Before, screen readers read these controls with no name.

- Updated the CLI's dependencies and build tools to get upstream fixes. The CLI works the same way.
- Fixed form reset in Svelte apps that render on the server. Before, a reset after the page hydrated cleared Checkbox, Switch, and Input. Now a reset puts Checkbox and Switch back to their default checked state. Input goes back to its default value, and so do Field controls that use Input.

## 3.4.0

### Minor Changes

- Added Svelte 5 support as a public beta. Install the `@starwind-ui/svelte` package or use the Starwind CLI to add Svelte components. Supports Svelte 5.29 and newer versions before Svelte 6, with setup for Vite, SvelteKit, and Astro projects.

### Patch Changes

- Reduced repeated JavaScript when an Astro page uses multiple Starwind components. Existing component APIs and page-transition behavior stay the same.
- Added AvatarGroup and AvatarGroupCount to display overlapping avatars with a count. The overlap scales with the avatar size and supports right-to-left layouts.
- Fixed missing styles when setting up Starwind in an Astro project without a shared layout. The CLI now imports the stylesheet in the home page and tells you which file it updated. If it cannot add the import, it shows you what to add yourself.

  When a component fails to install, the CLI now shows an error and exits with a failure code so scripts and CI can detect the problem. It also lists the components that installed successfully.

- Fixed Color Picker form resets in React and Vue. Canceling a reset now keeps the selected color and format, and a pending reset no longer overwrites a newer selection or slider change.

  For custom Runtime integrations, the new `stateSync` subscription lets you update your UI after a form reset finishes without firing a user-change event.

- Fixed Combobox values and input text after form resets. Canceling a reset keeps the current value, and a pending reset no longer overwrites newer input.

  In React, pressing Escape restores the expected input text. In Vue, canceling an input change restores the previous text.

- Fixed an open Context Menu jumping away from where it was opened when the component updates. It now keeps its position until the next time you open it at another location.
- React, Vue, and Svelte Form components now support validation settings, server errors, and options for when errors appear. You can use synchronous or asynchronous validators and configure submission and reset behavior through component props.
- Fixed several component updates and form resets:
  - In Vue, canceling a checkbox, switch, menu, or popup change now keeps its previous value or open state.
  - React and Vue checkboxes and switches keep their original form-reset values after options such as `readOnly` change. Checkbox Group selection now follows the group value, including when a child has its own checked value.
  - React Navigation Menu no longer crashes when the open content is removed. React Sidebar controls now match saved state, and each nested Sidebar opens and closes its own mobile sheet.
  - Vue and Svelte Color Picker keep app-controlled colors and formats under app control, including after form resets. Initialize a controlled value or format when the picker mounts; remount it to change between controlled and uncontrolled use.
  - Input and Dropzone keep working after their input elements or associated forms change. Custom Runtime integrations can call their new `refresh()` methods after these changes.

  Installing the Field Primitive through the CLI now includes its required Input files.

- Fixed component behavior in the following cases:
  - Vue Accordion, Collapsible, Tabs, and menu options keep their previous state when a change is canceled. Alert Dialog, Drawer, and Popover respond to open and close requests from app code.
  - React Checkbox and Switch, and Vue Switch, use the app-provided checked state for their initial native input value. React toggles inside Toggle Group start with the group's selected and disabled state.
  - React and Vue Input OTP restore the original default value after a form reset, including after `readOnly` changes.
  - Avatar connects replacement images and fallbacks. Fieldset keeps its accessible label linked to its current legend.
  - Dialog, Alert Dialog, and Drawer recognize trigger and close buttons added after the component mounts. Custom Runtime integrations can call the new `refresh()` method after adding or replacing these buttons.
  - Vue Toaster now uses the spacing set through its `gap` and `peek` props.

  Tabs keeps its initial `syncKey` for its mounted lifetime. Remount Tabs to change that key.

- Input OTP now shows a visible, blinking caret when focused in Astro, React, Vue, and Svelte. Its caret styles are included with the component.

  Popovers now shift to stay within the viewport near an edge, while keeping space between the popup and its trigger.

- Fixed Navigation Menu links after content moves into the shared viewport. Links still follow your close-on-select settings, canceled actions stay canceled, and links in nested menus affect the correct menu.
- Reduced background work on React pages with multiple menus, tooltips, or other components that use portals. These components now share the work of watching for changes to the page.
- Reduced the JavaScript loaded by form controls used without Field, including Checkbox and Select. Controls still connect to Field when it is used.

  In React 18, removing a Portal now releases references to its removed popup elements while the parent component stays mounted.

  React Color Picker now avoids rebuilding its controls when only the selected color changes. It still connects controls that your app adds or replaces.

- Fixed Select labels in Vue and Svelte when the selected option's text changes or its option loads after the value is set. The displayed label now updates while the popup is open or closed.
- React Select keeps its current selection when a form reset is canceled. A pending reset also preserves any newer value set by the user or app.

  Keep Select in the same form until a pending reset finishes. Moving it to another form during that reset is outside the supported behavior.

- Fixed CLI installs that omitted files or packages required by a component. Existing component APIs remain unchanged.
- Scroll Area now supports `autoViewport` in every framework. It defaults to `true`; set it to `false` to supply your own viewport and content parts. Color Picker channel sliders support `step` to set the amount each keyboard action changes the value. Menu and Context Menu submenu triggers accept an optional icon slot.

  Fixed Svelte Color Picker popup styling and clicks inside native dialogs.

  Keep custom portal targets for Color Picker controls inside the picker root so input changes reach the picker.

  Popover now preserves the `data-slot` set by components such as Color Picker, so their styles continue to apply.

- Reduced JavaScript in Svelte Checkbox, Switch, Select, Combobox, Context Menu, and Navigation Menu. Element props, event handlers, and refs keep the same behavior.
- Fixed nested overlays in Svelte dialogs appearing behind their parent or failing to receive clicks. Child overlays now stay above the overlay that opened them.
- Fixed Svelte Sidebar headings appearing disabled when they also open a collapsible section. Their tooltips remain available when the sidebar is collapsed and stay hidden in expanded or mobile views.
- Tabs now supports CSS entrance and exit animations. Panels stay visible until their exit animation finishes, while inactive content stops accepting keyboard focus and clicks. Use `data-starting-style` and `data-ending-style` to style the animations.

  When your code changes the selected tab, pressing Tab to enter the tab list now focuses that tab. Focus stays in place while someone is already navigating the list.

- Fixed open React tooltips and hover cards losing their position when the component updates. Tooltip also cancels a scheduled opening when disabled and responds to its trigger again when re-enabled.

  For custom Runtime integrations, Tooltip and Preview Card `setOpen` methods now accept an optional trigger element. Use it to restore an open overlay at its trigger.

- Fixed toasts skipping their entrance animation or leaving incorrect spacing when updated immediately, including when a promise resolves. Closing a toast also cancels any remaining entrance animation work.
- React Tooltip now reports a clear error if its Primitive markup is missing `Tooltip.Portal`.

  If you used the previous Primitive example, wrap `Tooltip.Positioner` and `Tooltip.Popup` in `Tooltip.Portal`. For inline rendering, keep the wrapper and set its `disabled` prop. Styled Tooltip already includes this wrapper and needs no change.

- Reduced JavaScript in Vue Checkbox, Checkbox Group, Switch, Radio, Radio Group, Toggle, and Toggle Group. Component props and defaults stay the same.
- Updated the loading icons in Vue Spinner, Dropzone, and Toast to match Astro and React.
- Reduced background work on Vue pages with multiple menus, tooltips, or other components that use portals. These components now share the work of watching for changes to the page.
- Fixed nested overlays in Vue and Svelte, including Select menus appearing behind a Color Picker.

  Nested overlays can now render directly under the document body. If your custom CSS selectors or DOM queries depend on an overlay staying inside its parent, set a portal container or add `data-floating-root` to the element that should contain it. Overlays inside Dialog still use its floating container.

## 3.3.2

### Patch Changes

- Select, Combobox, and Menu groups now get their name from their visible heading, so screen readers announce the group. The Tabs indicator now lines up with the selected tab when a parent element is scaled. Astro, React, and Vue get these fixes, and the CLI delivers them to installed components. The Vue package stays on its beta release channel.
- Removed old comments from the Vue component files that said the code was internal and not for release. The CLI also removes the blank line that these comments left in the Vue Primitive `index.ts` files that it copies into your project.
- Internal maintenance. Removed unused internal portal methods and old CLI helpers. Components work the same way, and the component files that the CLI installs do not change.
- Internal maintenance of how `starwind add` checks component names. It still adds components in the order that you give, and it still warns about unknown names.

## 3.3.1

### Patch Changes

- The CLI no longer adds the deprecated `baseUrl` option when it sets up TypeScript path aliases in a Vue project. New Vue projects can now build with TypeScript 6. The CLI keeps your existing settings.

## 3.3.0

### Minor Changes

- The CLI now supports Vue 3.5 as a public beta. You can use it to set up a Vue project and add Vue components.

## 3.2.0

### Minor Changes

- A component can now get a behavior fix without new component files. The CLI now tracks the version of a component's files apart from the version of its behavior. When an update changes only the behavior of a Styled component or Primitive, `starwind update` keeps your customized files.

### Patch Changes

- Move Pagination sizing from the root to each link. Page links now default to the Starwind icon button size, previous and next controls default to the normal medium button size, and every control accepts direct Button size overrides. Keep the direction chevrons static on hover.
- Styled popup components, such as Popover, Select, Combobox, Tooltip, and Dropdown, now accept `portalContainer` to set where the popup renders and `disablePortal` to render it in place.
- On mobile browsers, a tap on the Select button now closes an open Select list, and a tap on an option now selects it.
- You can now import the `toast` function and its types from the Toast component in your project, from the same file as the Toast parts.

## 3.1.0

### Minor Changes

- Tooltip and Hover Card now let you add classes to their Positioner. Their default stacking level (`z-index`) is now on the Positioner.
- Added the `--starwind-ui-version` option for older Astro projects. It selects the Starwind Pro V2 registry, which no longer changes, and checks that the version is valid.

### Patch Changes

- Use Starwind semantic color tokens directly in Prose styles.

## 3.0.1

### Patch Changes

- Every Primitive that the CLI copies into your project now starts at version `1.0.0`. Later Primitive updates use normal patch, minor, and major versions.

## 3.0.0

### Major Changes

- New major version of the Starwind CLI. It works with Starwind Runtime and includes version 2 of the styled component registry.

  The CLI now installs styled components for Astro and React. It has commands to add, update, list, search, and preview Primitive source files. It keeps track of projects that mix frameworks and registries. It installs Starwind Pro components directly, and it moves existing projects to components that use Runtime in a safe way.

  `starwind remove` now knows which framework each component uses. The CLI finds styled components that depend on each other in a loop, and it finds conflicts with your local files. It checks registry package versions and your configuration before it changes any files. It keeps the files that it manages inside your project folder, and it sends registry credentials only to trusted sites.

### Minor Changes

- Added a styled `DropdownLinkItem` for links that go to another page. Use `DropdownItem` for menu actions.
- Card section gaps and padding now come from one `--card-spacing` CSS variable that you can override. The default and small sizes set this variable in the same way in Astro and React.
- Each styled component now has one clear place where you set its size. The `sm`, `md`, and `lg` sizes still default to `md`.

  To update components with child parts, move the child size to the root:

  ```diff
  -<PaginationLink size="sm" />
  +<Pagination size="sm"><PaginationLink /></Pagination>

  -<RadioGroupItem size="lg" value="one" />
  +<RadioGroup size="lg"><RadioGroupItem value="one" /></RadioGroup>

  -<InputOtpSlot size="sm" index={0} />
  +<InputOtp size="sm"><InputOtpSlot index={0} /></InputOtp>

  -<ToggleGroupItem size="lg" value="bold" />
  +<ToggleGroup size="lg"><ToggleGroupItem value="bold" /></ToggleGroup>
  ```

  You still set the size of Select and Combobox controls apart from their popup content. Set both props when they should match, or set different sizes on purpose:

  ```astro
  <SelectTrigger size="sm" />
  <SelectContent size="lg">...</SelectContent>

  <ComboboxInput size="sm" />
  <ComboboxContent size="lg">...</ComboboxContent>
  ```

  For Color Picker, set the size of the trigger and of the inline editor on `ColorPicker`. Set the size of the popup editor on `ColorPickerContent`. Remove `size` from the inner Color Picker parts. For a custom `ColorPickerInput`, use `formatContentSize` only when its format Select popup needs its own size:

  ```diff
  -<ColorPicker size="sm"><ColorPickerTrigger size="sm" /></ColorPicker>
  +<ColorPicker size="sm"><ColorPickerTrigger /></ColorPicker>

  -<ColorPickerInput size="sm" />
  +<ColorPickerInput formatContentSize="sm" />
  ```

- You can now install the styled Color Picker for Astro and React with the CLI, together with all of the components that it needs. Its Popover opens below the trigger, aligned to the start, and it only fades when it closes. Its inputs use the same style as Input. It has thin channel tracks and a trigger that shows only a swatch.

  When a Popover shifts to stay on screen, it no longer moves over its trigger. When there is little vertical space, the Color Picker uses the height that Popover measures and scrolls its own content. It does not cover the trigger or go off screen.

  The Astro and React Color Picker also look better. The color area and sliders have frames, and their thumbs stay fully visible at the ends. The controls are compact and follow the size. The EyeDropper button shows only an icon. Value swatches draw the color and the checkerboard as one background. The footer has dividers, and the Clear button shows only when Clear is allowed.

  The CLI moves older Color Picker installs to the new styled Color Picker, which uses Runtime. It updates their Select dependency in the normal way, and it no longer keeps the old compatibility layer.

- Added `sm` and `md` sizes to the styled Navigation Menu. `size` sets the size of native triggers, List spacing, indicators, and Links that use `navigationMenuTriggerStyle()`. `contentSize` sets the size of the shared popup. It defaults to `size`, so one prop is enough when the sizes match. You can still set a different `contentSize` on purpose.

  Fixed how the styled `NavigationMenuTrigger` looks with `asChild`. A native Trigger still gets all of the Navigation Menu trigger styles and its chevron icon. A child control that you pass with `asChild` now keeps its own markup and look. It still works in the same way as before. Its own attributes still win, and the class that you set on the Trigger still applies.

  Migration: a child control that you pass with `asChild` no longer gets the default Navigation Menu trigger styles, the root size, or the chevron icon. Style the child directly, and put any icon that you want inside it.

- Renamed the standard size of Card, Item, and Sidebar menu button from `default` to `md`. If you leave out `size`, you get the same medium style as before. Pass `size="md"` when you want to set the medium size in your code.
- Made the styled Color Picker simpler. `<ColorPicker />` with no children now renders a complete picker, and fewer parts are needed for advanced layouts. `ColorPicker` renders the popup picker, or the inline editor when you set `inline`. Alpha is still on by default. Use these props for common changes: `formatControl`, `formats`, `showEyeDropper`, `showValueText`, `clearable`, `swatches`, and `label`.

  Replace `ColorPickerRoot` with `<ColorPicker inline>`. Replace `ColorPickerLabel` with the `label` prop or your own label element. Replace `ColorPickerControl` with your own container element. `ColorPickerArea` now includes its thumb. `ColorPickerInput` includes the value input and accepts `formatControl="select" | "native" | "none"`. `ColorPicker` always renders its hidden form input. Replace `allowEmpty` plus `showClear` with `clearable`. For the default editor, pass swatch data in the `swatches` array.

  The styled Color Picker no longer lets you show a Clear button when empty values are not allowed. You also can no longer replace only the area thumb, the parts of the format selector, or the hidden input. Use the Color Picker Primitive when you need to change those parts. The styled Color Picker still supports popup, inline, input-only, swatch-only, native select, form, and custom channel layouts.

### Patch Changes

- Accordions now let you close the open item by default. To keep one item open at all times, set `collapsible={false}`.
- In Astro and React, Accordion now shows a divider border on every item except the last one.
- Fixed styled Hover Card, Popover, and Tooltip triggers with `asChild`. A child control that you pass no longer gets the styles or display classes of the native Trigger. A native Trigger looks the same as before.

  Migration: if your child control used those Trigger classes for its look, style the child directly.

- Avatar images now work with the browser's lazy loading. Starwind still hides an image while it loads and when it fails to load. This includes Astro images from imported assets.
- Fixed the React Color Picker source code and the props that Astro Spinner passes to its SVG. With default options, `starwind init` now detects Astro and React projects. `starwind remove` has a new option to run without questions. Before each release, new tests now install the packed Astro and React packages with each supported framework version and package manager.
- CLI commands now finish all of their steps, including the final summary, before the CLI exits. Component lists are in alphabetical order. `starwind init` now detects the supported frameworks in your project. In an Astro project, it can set up React as a second framework. In a Vite React project that uses JavaScript, it adds the TypeScript settings that the installed TSX components need. The default export in each styled component's `index.ts` now has a name, such as `AccordionParts`, so framework tools show a clear name.
- Button now adds its script only to a native `<button>` that sets `focusableWhenDisabled`. A plain button, enabled or disabled, uses only HTML. In Astro and React, a `focusableWhenDisabled` button can now change between enabled and disabled and keep focus. Button Runtime now supports native buttons only. The docs and the Primitive files that the CLI copies are updated to match.
- Remove directional sliding from the styled Combobox closing animation while preserving its fade and
  scale motion.
- Avatar now uses an inline flex layout, so it is a true circle at the small, medium, and large sizes. This also applies to Avatars that you install with the CLI. Images and fallbacks still show as before.
- Styled Progress no longer animates when it changes between a set value and the indeterminate (loading) state. Normal value changes still animate, and reduced-motion settings still apply.
- The Astro and React Progress components that the CLI installs now handle unusual inputs in the same way as Runtime. This covers a `min` that is larger than `max`, a `min` that is equal to `max`, and values that are not valid or not finite numbers.
- Use the `default` style when Radio Group items and Progress indicators omit their color variant.
- Popups inside a native modal Dialog, such as menus and tooltips, now show above the Dialog and respond to clicks. This applies to Runtime, Astro, React, and components that you install with the CLI.
- Fixed the React Checkbox indicator in the Primitive files that the CLI copies into your project. The indicator now renders when the checkbox is checked or when you keep it mounted. It does not render when it is inactive or hidden.
- `starwind init` now shows one progress spinner while it installs dependencies, and not one spinner inside another.
- When you do not choose a package manager, the CLI now uses the one that your project uses to install dependencies. It also shows progress while it updates packages.
- The styled Color Picker area now stays usable on small screens. It keeps a minimum height. Its Popover opens on the side with the most space, and the content scrolls when neither side has enough space. The Astro and React Popover Primitives now let you use this collision setting. In the CLI, the styled Color Picker version continues from the versions of the older Color Picker.
- On touch devices, you can now drag in the Color Picker area in all directions. The keyboard controls work as before.
- Ensure Color Picker value and format controls follow the selected small, medium, or large size instead of retaining the shared input's medium dimensions.
- Fixed build errors in the Astro and React styled Color Picker when you pass swatches as plain color values or as objects with a label, in JavaScript and TypeScript.
- Dialog, Alert Dialog, and Sheet now play their full opening animation, even when the page is busy.
- A popup now closes when you click inside its component's root element but outside its trigger and popup. A click in a nested popup still keeps the parent open. This fixes Color Picker Popover closing in Astro and React. Other popups, such as Select, Menu, and Tooltip, now follow the same rule.
- Submenus now stay open while you move the pointer into a nested submenu.
- React Select now picks up a value that code sets without a change event. Because of this, the Color Picker format control shows its set format, with the selected style, before anyone uses it. The CLI includes the fixed React Select Primitive files.
- Fixed React Select items with an empty label in the Primitive files that the CLI copies into your project. An item with an empty label now keeps that empty label. Its value is still sent with the form while the list is closed.
- Changed the Form validation timing options. `validationTiming` sets when fields check before the first submit, and `revalidationTiming` sets when they check after it. Form also has new methods to validate fields, show errors, reset validation, and set errors from outside the form, such as server errors. The Astro and React packages and the Primitive files that the CLI copies include these changes.

  To update from the beta: the old `input` timing and the old `change` timing both become `change`. The old `change` timing ran only after the user finished a change. The new `change` runs on every accepted change to the value. A timing that runs only after the user finishes a change is no longer available. The defaults stay the same: validation on `submit`, revalidation on `change`, and errors shown on `submit`. After the first submit, `revalidationTiming` replaces `validationTiming`. The two no longer add together.

- `starwind init` now sets up Vite React, Next.js App Router, and TanStack Start projects to match each framework. It keeps React client boundaries in place, and it adds a theme setup that works with server rendering.
- `starwind init` now supports React Router in framework mode and the Next.js Pages Router. In a Pages Router project, component styles go through the global stylesheet, so the installed interactive components build with Next.js.
- `starwind init` now installs the setup packages that your framework needs. The CLI includes the list of these packages.
- A change that you can cancel now gives the same `details` object to the callback and to the DOM event. The callback runs first, then the DOM event. The component changes only if neither one canceled the change. In React, you can still cancel a change before it applies, and React gets only the changes that apply. You can cancel React Combobox commands, and React Switch keeps its connection to its native form. The CLI copies the fixed React Primitive files into your project.
- Improved the hover color of the secondary Button. It now mixes colors from your theme.
- The installed Color Picker classes now use the short Tailwind CSS v4 syntax for CSS variables, without extra `var(...)` wrappers. The CSS output and the look stay the same.
- Updated the React Radio and Radio Group Primitive files that the CLI copies into your project. They now change only after Runtime accepts a change, and they follow value changes that come from outside the component.
- Updated the React Toggle Group Primitive files that the CLI copies into your project. They now include the Toggle Group context provider.

## 3.0.0-beta.8

### Patch Changes

- CLI commands now finish all of their steps, including the final summary, before the CLI exits. Component lists are in alphabetical order. `starwind init` now detects the supported frameworks in your project. In an Astro project, it can set up React as a second framework. In a Vite React project that uses JavaScript, it adds the TypeScript settings that the installed TSX components need. The default export in each styled component's `index.ts` now has a name, such as `AccordionParts`, so framework tools show a clear name.
- `starwind init` now shows one progress spinner while it installs dependencies, and not one spinner inside another.
- Fixed build errors in the Astro and React styled Color Picker when you pass swatches as plain color values or as objects with a label, in JavaScript and TypeScript.
- React Select now picks up a value that code sets without a change event. Because of this, the Color Picker format control shows its set format, with the selected style, before anyone uses it. The CLI includes the fixed React Select Primitive files.
- `starwind init` now sets up Vite React, Next.js App Router, and TanStack Start projects to match each framework. It keeps React client boundaries in place, and it adds a theme setup that works with server rendering.
- `starwind init` now supports React Router in framework mode and the Next.js Pages Router. In a Pages Router project, component styles go through the global stylesheet, so the installed interactive components build with Next.js.
- A change that you can cancel now gives the same `details` object to the callback and to the DOM event. The callback runs first, then the DOM event. The component changes only if neither one canceled the change. In React, you can still cancel a change before it applies, and React gets only the changes that apply. You can cancel React Combobox commands, and React Switch keeps its connection to its native form. The CLI copies the fixed React Primitive files into your project.

## 3.0.0-beta.7

### Patch Changes

- Fixed the React Color Picker source code and the props that Astro Spinner passes to its SVG. With default options, `starwind init` now detects Astro and React projects. `starwind remove` has a new option to run without questions. Before each release, new tests now install the packed Astro and React packages with each supported framework version and package manager.

## 3.0.0-beta.6

### Minor Changes

- Each styled component now has one clear place where you set its size. The `sm`, `md`, and `lg` sizes still default to `md`.

  To update components with child parts, move the child size to the root:

  ```diff
  -<PaginationLink size="sm" />
  +<Pagination size="sm"><PaginationLink /></Pagination>

  -<RadioGroupItem size="lg" value="one" />
  +<RadioGroup size="lg"><RadioGroupItem value="one" /></RadioGroup>

  -<InputOtpSlot size="sm" index={0} />
  +<InputOtp size="sm"><InputOtpSlot index={0} /></InputOtp>

  -<ToggleGroupItem size="lg" value="bold" />
  +<ToggleGroup size="lg"><ToggleGroupItem value="bold" /></ToggleGroup>
  ```

  You still set the size of Select and Combobox controls apart from their popup content. Set both props when they should match, or set different sizes on purpose:

  ```astro
  <SelectTrigger size="sm" />
  <SelectContent size="lg">...</SelectContent>

  <ComboboxInputGroup size="sm">...</ComboboxInputGroup>
  <ComboboxContent size="lg">...</ComboboxContent>
  ```

  For Color Picker, set the size of the trigger and of the inline editor on `ColorPicker`. Set the size of the popup editor on `ColorPickerContent`. Remove `size` from the inner Color Picker parts. For a custom `ColorPickerInput`, use `formatContentSize` only when its format Select popup needs its own size:

  ```diff
  -<ColorPicker size="sm"><ColorPickerTrigger size="sm" /></ColorPicker>
  +<ColorPicker size="sm"><ColorPickerTrigger /></ColorPicker>

  -<ColorPickerInput size="sm" />
  +<ColorPickerInput formatContentSize="sm" />
  ```

- Added `sm` and `md` sizes to the styled Navigation Menu. `size` sets the size of native triggers, List spacing, indicators, and Links that use `navigationMenuTriggerStyle()`. `contentSize` sets the size of the shared popup. It defaults to `size`, so one prop is enough when the sizes match. You can still set a different `contentSize` on purpose.

  Fixed how the styled `NavigationMenuTrigger` looks with `asChild`. A native Trigger still gets all of the Navigation Menu trigger styles and its chevron icon. A child control that you pass with `asChild` now keeps its own markup and look. It still works in the same way as before. Its own attributes still win, and the class that you set on the Trigger still applies.

  Migration: a child control that you pass with `asChild` no longer gets the default Navigation Menu trigger styles, the root size, or the chevron icon. Style the child directly, and put any icon that you want inside it.

- Renamed the standard size of Card, Item, and Sidebar menu button from `default` to `md`. If you leave out `size`, you get the same medium style as before. Pass `size="md"` when you want to set the medium size in your code.
- Made the styled Color Picker simpler. `<ColorPicker />` with no children now renders a complete picker, and fewer parts are needed for advanced layouts. `ColorPicker` renders the popup picker, or the inline editor when you set `inline`. Alpha is still on by default. Use these props for common changes: `formatControl`, `formats`, `showEyeDropper`, `showValueText`, `clearable`, `swatches`, and `label`.

  Replace `ColorPickerRoot` with `<ColorPicker inline>`. Replace `ColorPickerLabel` with the `label` prop or your own label element. Replace `ColorPickerControl` with your own container element. `ColorPickerArea` now includes its thumb. `ColorPickerInput` includes the value input and accepts `formatControl="select" | "native" | "none"`. `ColorPicker` always renders its hidden form input. Replace `allowEmpty` plus `showClear` with `clearable`. For the default editor, pass swatch data in the `swatches` array.

  The styled Color Picker no longer lets you show a Clear button when empty values are not allowed. You also can no longer replace only the area thumb, the parts of the format selector, or the hidden input. Use the Color Picker Primitive when you need to change those parts. The styled Color Picker still supports popup, inline, input-only, swatch-only, native select, form, and custom channel layouts.

### Patch Changes

- Fixed styled Hover Card, Popover, and Tooltip triggers with `asChild`. A child control that you pass no longer gets the styles or display classes of the native Trigger. A native Trigger looks the same as before.

  Migration: if your child control used those Trigger classes for its look, style the child directly.

- Fixed the React Checkbox indicator in the Primitive files that the CLI copies into your project. The indicator now renders when the checkbox is checked or when you keep it mounted. It does not render when it is inactive or hidden.
- Ensure Color Picker value and format controls follow the selected small, medium, or large size instead of retaining the shared input's medium dimensions.
- Fixed React Select items with an empty label in the Primitive files that the CLI copies into your project. An item with an empty label now keeps that empty label. Its value is still sent with the form while the list is closed.
- The installed Color Picker classes now use the short Tailwind CSS v4 syntax for CSS variables, without extra `var(...)` wrappers. The CSS output and the look stay the same.

## 3.0.0-beta.5

### Patch Changes

- On touch devices, you can now drag in the Color Picker area in all directions. The keyboard controls work as before.
- Updated the React Radio and Radio Group Primitive files that the CLI copies into your project. They now change only after Runtime accepts a change, and they follow value changes that come from outside the component.
- Updated the React Toggle Group Primitive files that the CLI copies into your project. They now include the Toggle Group context provider.

## 3.0.0-beta.4

### Patch Changes

- Avatar images now work with the browser's lazy loading. Starwind still hides an image while it loads and when it fails to load. This includes Astro images from imported assets.
- Popups inside a native modal Dialog, such as menus and tooltips, now show above the Dialog and respond to clicks. This applies to Runtime, Astro, React, and components that you install with the CLI.
- When you do not choose a package manager, the CLI now uses the one that your project uses to install dependencies. It also shows progress while it updates packages.
- The styled Color Picker area now stays usable on small screens. It keeps a minimum height. Its Popover opens on the side with the most space, and the content scrolls when neither side has enough space. The Astro and React Popover Primitives now let you use this collision setting. In the CLI, the styled Color Picker version continues from the versions of the older Color Picker.
- Dialog, Alert Dialog, and Sheet now play their full opening animation, even when the page is busy.
- A popup now closes when you click inside its component's root element but outside its trigger and popup. A click in a nested popup still keeps the parent open. This fixes Color Picker Popover closing in Astro and React. Other popups, such as Select, Menu, and Tooltip, now follow the same rule.
- Submenus now stay open while you move the pointer into a nested submenu.
- Changed the Form validation timing options. `validationTiming` sets when fields check before the first submit, and `revalidationTiming` sets when they check after it. Form also has new methods to validate fields, show errors, reset validation, and set errors from outside the form, such as server errors. The Astro and React packages and the Primitive files that the CLI copies include these changes.

  To update from the beta: the old `input` timing and the old `change` timing both become `change`. The old `change` timing ran only after the user finished a change. The new `change` runs on every accepted change to the value. A timing that runs only after the user finishes a change is no longer available. The defaults stay the same: validation on `submit`, revalidation on `change`, and errors shown on `submit`. After the first submit, `revalidationTiming` replaces `validationTiming`. The two no longer add together.

- `starwind init` now installs the setup packages that your framework needs. The CLI includes the list of these packages.

## 3.0.0-beta.3

### Minor Changes

- Added a styled `DropdownLinkItem` for links that go to another page. Use `DropdownItem` for menu actions.
- Card section gaps and padding now come from one `--card-spacing` CSS variable that you can override. The default and small sizes set this variable in the same way in Astro and React.

### Patch Changes

- In Astro and React, Accordion now shows a divider border on every item except the last one.
- Avatar now uses an inline flex layout, so it is a true circle at the small, medium, and large sizes. This also applies to Avatars that you install with the CLI. Images and fallbacks still show as before.
- Styled Progress no longer animates when it changes between a set value and the indeterminate (loading) state. Normal value changes still animate, and reduced-motion settings still apply.
- The Astro and React Progress components that the CLI installs now handle unusual inputs in the same way as Runtime. This covers a `min` that is larger than `max`, a `min` that is equal to `max`, and values that are not valid or not finite numbers.

## 3.0.0-beta.2

### Minor Changes

- You can now install the styled Color Picker for Astro and React with the CLI, together with all of the components that it needs. Its Popover opens below the trigger, aligned to the start, and it only fades when it closes. Its inputs use the same style as Input. It has thin channel tracks and a trigger that shows only a swatch.

  When a Popover shifts to stay on screen, it no longer moves over its trigger. When there is little vertical space, the Color Picker uses the height that Popover measures and scrolls its own content. It does not cover the trigger or go off screen.

  The Astro and React Color Picker also look better. The color area and sliders have frames, and their thumbs stay fully visible at the ends. The controls are compact and follow the size. The EyeDropper button shows only an icon. Value swatches draw the color and the checkerboard as one background. The footer has dividers, and the Clear button shows only when Clear is allowed.

  The CLI moves older Color Picker installs to the new styled Color Picker, which uses Runtime. It updates their Select dependency in the normal way, and it no longer keeps the old compatibility layer.

### Patch Changes

- Accordions now let you close the open item by default. To keep one item open at all times, set `collapsible={false}`.
- Button now adds its script only to a native `<button>` that sets `focusableWhenDisabled`. A plain button, enabled or disabled, uses only HTML. In Astro and React, a `focusableWhenDisabled` button can now change between enabled and disabled and keep focus. Button Runtime now supports native buttons only. The docs and the Primitive files that the CLI copies are updated to match.
- Improved the hover color of the secondary Button. It now mixes colors from your theme.

## 2.0.1

### Patch Changes

- Updated dependencies [0c0c4a7]
- Updated dependencies [e793f8d]
- Updated dependencies [6b8d786]
  - @starwind-ui/core@2.0.1

## 2.0.0

### Major Changes

- a170442: The CLI now needs Node.js 22.12.0 or newer, the same as Astro 6.

### Minor Changes

- 87f35ec: Added the `search` command.
- 72b3b89: Added the `docs` command.

### Patch Changes

- Updated dependencies [d2f67d1]
- Updated dependencies [283f35e]
- Updated dependencies [3f73476]
- Updated dependencies [11291f4]
- Updated dependencies [24feea4]
- Updated dependencies [1f2f57c]
- Updated dependencies [a2b3687]
- Updated dependencies [8c2806f]
- Updated dependencies [7a2da11]
- Updated dependencies [9af78d5]
  - @starwind-ui/core@2.0.0

## 1.16.2

### Patch Changes

- 8c5d9e7: Made it clearer how to install Starwind Pro components with shadcn.
  - @starwind-ui/core@1.16.2

## 1.16.1

### Patch Changes

- Updated dependencies [43a7435]
- Updated dependencies [ece15f2]
  - @starwind-ui/core@1.16.1

## 1.16.0

### Minor Changes

- a662227: The CLI can now install utility files.
- 4118e32: `starwind init` now adds a VS Code code snippet for the theme toggle.

### Patch Changes

- d7e6e8e: Updated the default secondary styles.
- Updated dependencies [4ea7955]
- Updated dependencies [6a3b754]
- Updated dependencies [7bc43d2]
- Updated dependencies [a2153f5]
- Updated dependencies [d865158]
- Updated dependencies [0bf0403]
- Updated dependencies [f8953e5]
  - @starwind-ui/core@1.16.0

## 1.15.5

### Patch Changes

- e179b78: Added the `setup` command. It adds Starwind Pro to an existing Starwind UI project.
  - @starwind-ui/core@1.15.5

## 1.15.4

### Patch Changes

- Updated dependencies [af156c5]
  - @starwind-ui/core@1.15.4

## 1.15.3

### Patch Changes

- 734f2e9: Added the `--yes` and `--package-manager` options to the `add` and `update` commands.
  - @starwind-ui/core@1.15.3

## 1.15.2

### Patch Changes

- Updated dependencies [c997e6f]
- Updated dependencies [17d0877]
  - @starwind-ui/core@1.15.2

## 1.15.0

### Patch Changes

- a6c2f2c: Added sidebar CSS variables to the Starwind CSS file.
- Updated dependencies [2a7b70e]
- Updated dependencies [c667fb9]
- Updated dependencies [225ceb1]
- Updated dependencies [efa8569]
- Updated dependencies [eece2cc]
- Updated dependencies [b4bd93d]
  - @starwind-ui/core@1.15.0

## 1.14.0

### Minor Changes

- be76e48: `starwind init --pro` now creates `.env.local` with a demo `STARWIND_LICENSE_KEY` variable, and it adds the file to `.gitignore`.
- b8e37af: `starwind init` now imports the Starwind CSS file and sets up tsconfig path aliases for you.

### Patch Changes

- Updated dependencies [05ad2c7]
  - @starwind-ui/core@1.14.0

## 1.13.0

### Patch Changes

- 8ae0c3e: The `add` command message now gives more detail.
- 676a68a: Improved the steps of the `add` command.
- Updated dependencies [708806e]
- Updated dependencies [c3e979a]
- Updated dependencies [0662058]
- Updated dependencies [3a1a86a]
- Updated dependencies [e574ea6]
- Updated dependencies [5cfefe4]
- Updated dependencies [03d5d9a]
- Updated dependencies [db9b710]
- Updated dependencies [4105668]
  - @starwind-ui/core@1.13.0

## 1.12.4

### Patch Changes

- 13b7c60: The CLI now allows newer dependency versions, so you can get their bug fixes.
- Updated dependencies [13b7c60]
  - @starwind-ui/core@1.12.4

## 1.12.2

### Patch Changes

- 9a1108f: Fixed package installs and CLI use on Windows.
  - @starwind-ui/core@1.12.2

## 1.12.1

### Patch Changes

- Updated dependencies [f7ad6e1]
- Updated dependencies [88e2d11]
  - @starwind-ui/core@1.12.1

## 1.12.0

### Patch Changes

- faf85f1: `starwind init` now adds commas correctly when it changes your Astro config file.
- Updated dependencies [2320eaf]
- Updated dependencies [7b43fcb]
- Updated dependencies [fb5651f]
- Updated dependencies [7773330]
- Updated dependencies [ce55d46]
- Updated dependencies [64c1c3a]
- Updated dependencies [5121926]
  - @starwind-ui/core@1.12.0

## 1.11.2

### Patch Changes

- Updated dependencies [33dd20a]
  - @starwind-ui/core@1.11.2

## 1.11.1

### Patch Changes

- 873a1b6: Added the `--primary-accent` and `--secondary-accent` color variables. The default CSS file is now closer to shadcn.
- Updated dependencies [e2e411c]
- Updated dependencies [b255995]
  - @starwind-ui/core@1.11.1

## 1.11.0

### Patch Changes

- Updated dependencies [c0a2da8]
- Updated dependencies [6793ef1]
  - @starwind-ui/core@1.11.0

## 1.10.1

### Patch Changes

- Updated dependencies [eaaec1b]
  - @starwind-ui/core@1.10.1

## 1.10.0

### Minor Changes

- cffaf7e: The starting Starwind CSS file now matches the new component styles.
- 21ca5de: The CLI now installs version 3 of tailwind-variants.

### Patch Changes

- Updated dependencies [1f83bc0]
- Updated dependencies [bdcbfe3]
- Updated dependencies [96de92c]
- Updated dependencies [9261789]
- Updated dependencies [680f584]
  - @starwind-ui/core@1.10.0

## 1.9.0

### Minor Changes

- 3e30f0b: `init` and `add` can now install from a private registry and set it up for you.
- 26821d2: The CLI can now install and upgrade the registry dependencies of a component.

### Patch Changes

- c4aea05: Improved how the CLI installs npm dependencies for Starwind components.
- 9da60b2: Changed the default CSS radius variable to 0.625rem to match shadcn.
- Updated dependencies [ef55ef6]
- Updated dependencies [432168d]
- Updated dependencies [b83b5d5]
- Updated dependencies [5f3769c]
- Updated dependencies [e8e9a39]
- Updated dependencies [f9c3fa3]
- Updated dependencies [9a5187d]
  - @starwind-ui/core@1.9.0

## 1.8.0

### Minor Changes

- 8044e1f: `starwind init` now has better control of the versions of the packages that it installs, and it also installs tailwind-merge. Closes #42

### Patch Changes

- - Initial changeset setup.
- Updated dependencies
  - @starwind-ui/core@1.8.0
