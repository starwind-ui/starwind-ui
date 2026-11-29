---
"starwind": patch
---

You can now translate the built-in English text in the Styled Color Picker. Each new prop is optional and replaces one whole string. When you do not set it, the picker shows the same English text as before.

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
