import {
  ColorPickerArea,
  ColorPickerAreaInput,
  ColorPickerChannelSlider,
  ColorPickerChannelSliderInput,
  ColorPickerRoot,
} from "@starwind-ui/vue/color-picker";
import { describe, expect, it } from "vitest";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { colorPickerChildren } from "./tree.js";

describe("Vue Color Picker SSR", () => {
  it("renders deterministic complete compound anatomy without browser globals", async () => {
    const render = () =>
      renderToString(
        createSSRApp({
          render: () =>
            h(ColorPickerRoot, { defaultValue: "#336699", name: "accent" }, colorPickerChildren),
        }),
      );
    const html = await render();
    expect(await render()).toBe(html);
    expect(html).toContain("data-sw-color-picker");
    expect(html).toContain("data-sw-color-picker-area");
    expect(html).toContain("data-sw-color-picker-channel-slider");
    expect(html).toContain("data-sw-color-picker-hidden-input");
    expect(html).toContain("#336699");
  });

  it("renders label options into the server markup before Runtime starts", async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(
            ColorPickerRoot,
            {
              defaultValue: "#336699",
              hueLabel: "Farbton",
              saturationLabel: "Sättigung",
              areaRoleDescriptionLabel: "Farbfläche",
            },
            () => [
              h(ColorPickerArea, null, () => h(ColorPickerAreaInput, { axis: "x" })),
              h(ColorPickerChannelSlider, { channel: "hue" }, () =>
                h(ColorPickerChannelSliderInput),
              ),
            ],
          ),
      }),
    );

    expect(html).toContain('data-hue-label="Farbton"');
    expect(html).toContain('data-area-role-description-label="Farbfläche"');
    expect(html).not.toContain("data-alpha-label");
    expect(html).toMatch(
      /<input(?=[^>]*data-sw-color-picker-channel-input)(?=[^>]*aria-label="Farbton")(?=[^>]*aria-valuetext="Farbton 210°")[^>]*>/,
    );
    expect(html).toMatch(
      /<input(?=[^>]*data-sw-color-picker-area-input)(?=[^>]*aria-label="Sättigung")(?=[^>]*aria-roledescription="Farbfläche")[^>]*>/,
    );
  });
});
