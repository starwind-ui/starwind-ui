---
"@starwind-ui/runtime": minor
"@starwind-ui/astro": minor
"@starwind-ui/react": minor
"@starwind-ui/vue": minor
"@starwind-ui/svelte": minor
"starwind": patch
---

You can now translate the text that a Color Picker announces to screen readers. The Color Picker Primitive Root (`ColorPickerRoot`) has ten new text props. Each one is optional and uses the English text when you do not set it.

- `emptyLabel` sets the text for an empty color in the server-rendered markup. The default is "Empty". After the picker starts, the sliders announce the last color.
- `areaRoleDescriptionLabel` sets the role description of the color area. The default is "2D Slider".
- `hueLabel`, `saturationLabel`, `brightnessLabel`, `lightnessLabel`, `redLabel`, `greenLabel`, `blueLabel`, and `alphaLabel` set the channel names. The defaults are "Hue", "Saturation", and so on.

The channel names go into the slider names, the value text such as "Farbton 180°", and the color description. Set `locale` to format the numbers for the same language.

```astro
<ColorPickerRoot locale="de-DE" hueLabel="Farbton" alphaLabel="Deckkraft" />
```

The props work the same in Astro, React, Vue, and Svelte. The props apply to the server-rendered markup and to the picker after it starts. When you change a prop in React, Vue, or Svelte, the picker updates the text. An `aria-label` that you pass to a slider input stays in place. In Astro, pass it through `input({ ariaLabel })`.
