---
"@starwind-ui/runtime": patch
"@starwind-ui/astro": patch
"@starwind-ui/react": patch
"@starwind-ui/vue": patch
"@starwind-ui/svelte": patch
"starwind": patch
---

Select, Combobox, Menu, and Context Menu popups now stay on screen when their trigger is near the side of the screen, for example on a phone. The Styled Dropdown uses Menu, so it gets the same fix.

On some Android phones, a Select with a long list opened partly off screen. The list did not switch to the other alignment, even when that alignment had room. Now it switches.

When a popup does not fit with either alignment, it now moves along its trigger until it fits on screen. It stays next to the trigger and keeps its side. Before, part of the popup went off screen. Submenus work the same way.
