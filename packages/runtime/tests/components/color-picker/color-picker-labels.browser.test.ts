import { afterEach, describe, expect, it } from "vitest";
import {
  type ColorPickerInitialPartProjection,
  type ColorPickerInitialStateOptions,
  createColorPicker,
  createColorPickerInitialState,
  projectColorPickerInitialPart,
} from "../../../src/components/color-picker";

afterEach(() => {
  document.body.innerHTML = "";
});

const GERMAN = {
  emptyLabel: "Leer",
  areaRoleDescriptionLabel: "Farbfläche",
  hueLabel: "Farbton",
  saturationLabel: "Sättigung",
  brightnessLabel: "Helligkeit",
  lightnessLabel: "Hellwert",
  redLabel: "Rot",
  greenLabel: "Grün",
  blueLabel: "Blau",
  alphaLabel: "Deckkraft",
} as const;

const ATTRIBUTES = {
  emptyLabel: "data-empty-label",
  areaRoleDescriptionLabel: "data-area-role-description-label",
  hueLabel: "data-hue-label",
  saturationLabel: "data-saturation-label",
  brightnessLabel: "data-brightness-label",
  lightnessLabel: "data-lightness-label",
  redLabel: "data-red-label",
  greenLabel: "data-green-label",
  blueLabel: "data-blue-label",
  alphaLabel: "data-alpha-label",
} as const;

describe("Color Picker label options", () => {
  it("uses every label option for names, value text, role description, and color description", () => {
    const root = render({ channels: ["hue", "saturation", "brightness", "alpha"] });
    const picker = createColorPicker(root, {
      ...GERMAN,
      defaultValue: "hsb(180, 25%, 80%)",
      format: "hsb",
      allowEmpty: true,
    });

    expect(channel(root, "hue").getAttribute("aria-label")).toBe("Farbton");
    expect(channel(root, "alpha").getAttribute("aria-label")).toBe("Deckkraft");
    expect(channel(root, "hue").getAttribute("aria-valuetext")).toBe("Farbton 180°");
    expect(channel(root, "alpha").getAttribute("aria-valuetext")).toBe("Deckkraft 100%");
    expect(areaInput(root, "x").getAttribute("aria-label")).toBe("Sättigung");
    expect(areaInput(root, "y").getAttribute("aria-label")).toBe("Helligkeit");
    expect(areaInput(root, "x").getAttribute("aria-valuetext")).toBe(
      "Sättigung 25%, Helligkeit 80%",
    );
    expect(areaInput(root, "x").getAttribute("aria-roledescription")).toBe("Farbfläche");
    expect(channel(root, "hue").getAttribute("aria-description")).toBe(
      "hsb(180, 25%, 80%); Farbton 180°, Sättigung 25%, Helligkeit 80%, Deckkraft 100%",
    );
    for (const [option, attribute] of Object.entries(ATTRIBUTES)) {
      expect(root.getAttribute(attribute)).toBe(GERMAN[option as keyof typeof GERMAN]);
    }

    picker.setFormat("rgb", { emit: false });
    expect(channel(root, "hue").getAttribute("aria-description")).toBe(
      "rgb(153, 204, 204); Rot 153, Grün 204, Blau 204, Deckkraft 100%",
    );
    picker.setFormat("hsl", { emit: false });
    expect(channel(root, "hue").getAttribute("aria-description")).toContain("Hellwert");
  });

  it("uses emptyLabel in server markup for an empty value", () => {
    const state = createColorPickerInitialState({ ...GERMAN, allowEmpty: true, value: null });
    const slider = projectColorPickerInitialPart(state, {
      part: "channelSliderInput",
      channel: "hue",
    });
    const area = projectColorPickerInitialPart(state, { part: "areaInput", axis: "x" });

    expect(state.colorDescription).toBe("Leer");
    expect(slider.attributes["aria-valuetext"]).toBe("Leer");
    expect(slider.attributes["aria-description"]).toBe("Leer");
    expect(area.attributes["aria-valuetext"]).toBe("Leer");

    const english = createColorPickerInitialState({ allowEmpty: true, value: null });
    expect(english.colorDescription).toBe("Empty");
    expect(
      projectColorPickerInitialPart(english, { part: "channelSliderInput", channel: "hue" })
        .attributes["aria-valuetext"],
    ).toBe("Empty");
  });

  it("keeps English text and markup when no label option is set", () => {
    const root = render({ channels: ["hue"] });
    createColorPicker(root);

    expect(channel(root, "hue").getAttribute("aria-label")).toBe("Hue");
    expect(channel(root, "hue").getAttribute("aria-valuetext")).toBe("Hue 0°");
    expect(areaInput(root, "x").getAttribute("aria-roledescription")).toBe("2D Slider");
    for (const attribute of Object.values(ATTRIBUTES)) {
      expect(root.hasAttribute(attribute)).toBe(false);
    }
  });

  it("reads server-rendered label attributes when Astro creates the controller with no options", () => {
    const root = renderProjected({ ...GERMAN, defaultValue: "#336699", format: "rgb" });
    for (const [option, attribute] of Object.entries(ATTRIBUTES)) {
      expect(root.getAttribute(attribute)).toBe(GERMAN[option as keyof typeof GERMAN]);
    }
    expect(channel(root, "hue").getAttribute("aria-label")).toBe("Farbton");

    const picker = createColorPicker(root);

    expect(channel(root, "hue").getAttribute("aria-label")).toBe("Farbton");
    expect(channel(root, "hue").getAttribute("aria-valuetext")).toBe("Farbton 210°");
    expect(channel(root, "hue").getAttribute("aria-description")).toBe(
      "rgb(51, 102, 153); Rot 51, Grün 102, Blau 153, Deckkraft 100%",
    );
    expect(areaInput(root, "x").getAttribute("aria-label")).toBe("Sättigung");
    expect(areaInput(root, "x").getAttribute("aria-roledescription")).toBe("Farbfläche");

    // The server wrote aria-label, and Runtime still owns it.
    picker.setOptions({ hueLabel: "Teinte", saturationLabel: "Saturation FR" });
    expect(channel(root, "hue").getAttribute("aria-label")).toBe("Teinte");
    expect(areaInput(root, "x").getAttribute("aria-label")).toBe("Saturation FR");
    expect(root.getAttribute("data-hue-label")).toBe("Teinte");

    picker.setOptions({ hueLabel: null, areaRoleDescriptionLabel: null });
    expect(channel(root, "hue").getAttribute("aria-label")).toBe("Hue");
    expect(channel(root, "hue").getAttribute("aria-valuetext")).toBe("Hue 210°");
    expect(areaInput(root, "x").getAttribute("aria-roledescription")).toBe("2D Slider");
    expect(root.hasAttribute("data-hue-label")).toBe(false);
    expect(root.hasAttribute("data-area-role-description-label")).toBe(false);
    expect(root.getAttribute("data-alpha-label")).toBe("Deckkraft");
  });

  it("reads hand-written label attributes on the root", () => {
    const root = render({ channels: ["hue"] });
    root.setAttribute("data-hue-label", "Teinte");
    root.setAttribute("data-area-role-description-label", "Zone");
    createColorPicker(root);

    expect(channel(root, "hue").getAttribute("aria-label")).toBe("Teinte");
    expect(channel(root, "hue").getAttribute("aria-valuetext")).toBe("Teinte 0°");
    expect(areaInput(root, "x").getAttribute("aria-roledescription")).toBe("Zone");
  });

  it("prefers an option over the matching root attribute", () => {
    const root = render({ channels: ["hue"] });
    root.setAttribute("data-hue-label", "Teinte");
    createColorPicker(root, { hueLabel: "Farbton" });

    expect(channel(root, "hue").getAttribute("aria-label")).toBe("Farbton");
    expect(root.getAttribute("data-hue-label")).toBe("Farbton");
  });

  it("orders authored attributes, then function options, then label options, then English", () => {
    const root = render({ channels: ["hue", "alpha"] });
    channel(root, "alpha").setAttribute("aria-label", "Authored opacity");
    areaInput(root, "x").setAttribute("aria-roledescription", "Authored area");
    const picker = createColorPicker(root, {
      ...GERMAN,
      defaultValue: "#ff0000",
      getAriaValueText: (name, value) => `${name}=${value}`,
      getAreaRoleDescription: () => "Function area",
      getColorDescription: () => "Function description",
    });

    expect(channel(root, "alpha").getAttribute("aria-label")).toBe("Authored opacity");
    expect(channel(root, "hue").getAttribute("aria-label")).toBe("Farbton");
    expect(channel(root, "hue").getAttribute("aria-valuetext")).toBe("hue=0");
    expect(channel(root, "hue").getAttribute("aria-description")).toBe("Function description");
    expect(areaInput(root, "x").getAttribute("aria-roledescription")).toBe("Authored area");
    expect(areaInput(root, "y").getAttribute("aria-roledescription")).toBe("Function area");

    picker.setOptions({
      getAriaValueText: undefined,
      getAreaRoleDescription: undefined,
      getColorDescription: undefined,
    });
    expect(channel(root, "hue").getAttribute("aria-valuetext")).toBe("Farbton 0°");
    expect(channel(root, "hue").getAttribute("aria-description")).toBe(
      "#ff0000; Rot 255, Grün 0, Blau 0, Deckkraft 100%",
    );
    expect(areaInput(root, "y").getAttribute("aria-roledescription")).toBe("Farbfläche");

    picker.setOptions({ alphaLabel: "Opazität", areaRoleDescriptionLabel: null });
    expect(channel(root, "alpha").getAttribute("aria-label")).toBe("Authored opacity");
    expect(channel(root, "alpha").getAttribute("aria-valuetext")).toBe("Opazität 100%");
    expect(areaInput(root, "x").getAttribute("aria-roledescription")).toBe("Authored area");
    expect(areaInput(root, "y").getAttribute("aria-roledescription")).toBe("2D Slider");
  });

  it("updates names live through setOptions and keeps a later authored name", () => {
    const root = render({ channels: ["hue"] });
    const picker = createColorPicker(root, { hueLabel: "A", defaultValue: "#ff0000" });
    expect(channel(root, "hue").getAttribute("aria-label")).toBe("A");

    picker.setOptions({ hueLabel: "B" });
    expect(channel(root, "hue").getAttribute("aria-label")).toBe("B");
    expect(channel(root, "hue").getAttribute("aria-valuetext")).toBe("B 0°");

    picker.setOptions({ hueLabel: undefined });
    expect(channel(root, "hue").getAttribute("aria-label")).toBe("B");

    picker.setOptions({ hueLabel: null });
    expect(channel(root, "hue").getAttribute("aria-label")).toBe("Hue");

    channel(root, "hue").setAttribute("aria-label", "Consumer hue");
    picker.setOptions({ hueLabel: "C" });
    expect(channel(root, "hue").getAttribute("aria-label")).toBe("Consumer hue");
    expect(channel(root, "hue").getAttribute("aria-valuetext")).toBe("C 0°");

    channel(root, "hue").removeAttribute("aria-label");
    picker.setOptions({ hueLabel: "D" });
    expect(channel(root, "hue").getAttribute("aria-label")).toBe("D");
  });

  it("removes Runtime names on destroy so a new controller can use a new name", () => {
    const root = render({ channels: ["hue"] });
    const first = createColorPicker(root, { hueLabel: "A", saturationLabel: "S" });
    expect(areaInput(root, "x").getAttribute("aria-label")).toBe("S");

    first.destroy();
    expect(channel(root, "hue").hasAttribute("aria-label")).toBe(false);
    expect(areaInput(root, "x").hasAttribute("aria-label")).toBe(false);

    createColorPicker(root, { hueLabel: "B" });
    expect(channel(root, "hue").getAttribute("aria-label")).toBe("B");
    // Like data-locale, the root keeps the label attributes for the next controller.
    expect(areaInput(root, "x").getAttribute("aria-label")).toBe("S");
  });
});

function render({ channels = ["hue", "alpha"] }: { channels?: string[] } = {}) {
  const wrapper = document.createElement("div");
  wrapper.innerHTML = `<div data-sw-color-picker><span data-sw-color-picker-label>Color</span><div data-sw-color-picker-area><span data-sw-color-picker-area-thumb></span><input data-sw-color-picker-area-input data-axis="x"><input data-sw-color-picker-area-input data-axis="y"></div>${channels.map(slider).join("")}<input data-sw-color-picker-hidden-input></div>`;
  const root = wrapper.firstElementChild as HTMLElement;
  document.body.append(root);
  return root;
}

/** Builds the markup that the Astro Root writes on the server from the same projections. */
function renderProjected(options: ColorPickerInitialStateOptions) {
  const state = createColorPickerInitialState(options);
  const root = render({ channels: ["hue", "alpha"] });
  apply(root, projectColorPickerInitialPart(state, { part: "root" }));
  for (const axis of ["x", "y"] as const) {
    apply(areaInput(root, axis), projectColorPickerInitialPart(state, { part: "areaInput", axis }));
  }
  for (const name of ["hue", "alpha"] as const) {
    apply(
      channel(root, name),
      projectColorPickerInitialPart(state, { part: "channelSliderInput", channel: name }),
    );
  }
  return root;
}

function apply(element: HTMLElement, projection: ColorPickerInitialPartProjection) {
  for (const [name, value] of Object.entries(projection.attributes)) {
    if (value !== undefined && value !== false) element.setAttribute(name, String(value));
  }
}

function slider(name: string) {
  return `<div data-sw-color-picker-channel-slider data-channel="${name}"><span data-sw-color-picker-channel-slider-thumb></span><input data-sw-color-picker-channel-input></div>`;
}
function areaInput(root: HTMLElement, axis: string) {
  return root.querySelector<HTMLInputElement>(
    `[data-sw-color-picker-area-input][data-axis=${axis}]`,
  )!;
}
function channel(root: HTMLElement, name: string) {
  return root
    .querySelector(`[data-sw-color-picker-channel-slider][data-channel=${name}]`)!
    .querySelector<HTMLInputElement>("[data-sw-color-picker-channel-input]")!;
}
