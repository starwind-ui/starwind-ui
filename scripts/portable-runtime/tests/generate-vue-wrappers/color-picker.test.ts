import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { format, resolveConfig } from "prettier";
import { afterEach, describe, expect, it } from "vitest";
import { colorPickerLabelOptionProps } from "../../contracts/primitive/color-picker.js";
import { createVueComponentHeader } from "../../renderers/framework-adapters/vue/primitive-package.js";
import { assertVueSfcCompiles } from "../../renderers/framework-adapters/vue/sfc-compiler.js";
import { primitiveGeneratorRegistry } from "../../renderers/primitive-generator-registry.js";
import { createTsHeader } from "../../renderers/shared.js";
import { compactCode } from "../source-comparison.js";
import { generateSelectedVueStyledGroups } from "./selected-styled-groups.js";

const GENERATED_BY = "scripts/portable-runtime/generate-vue-wrappers.ts";
const PARTS = [
  "Area",
  "AreaBackground",
  "AreaInput",
  "AreaThumb",
  "ChannelInput",
  "ChannelSlider",
  "ChannelSliderInput",
  "ChannelSliderThumb",
  "ChannelSliderTrack",
  "Clear",
  "Control",
  "EyeDropperTrigger",
  "FormatControl",
  "FormatSelect",
  "HiddenInput",
  "Label",
  "Root",
  "Swatch",
  "SwatchGroup",
  "TransparencyGrid",
  "ValueInput",
  "ValueSwatch",
  "ValueText",
] as const;

describe("generated Vue Color Picker Primitive", () => {
  const temporaryRoots: string[] = [];

  afterEach(async () => {
    await Promise.all(
      temporaryRoots.splice(0).map((root) => rm(root, { force: true, recursive: true })),
    );
  });

  it("generates the complete deterministic compiler-valid family", async () => {
    const first = await generateColorPicker();
    expect(await generateColorPicker()).toEqual(first);
    expect([...first.keys()].sort()).toEqual(
      [
        ...PARTS.map((part) => `ColorPicker${part}.vue`),
        "ColorPickerContext.ts",
        "index.ts",
      ].sort(),
    );
    for (const [name, source] of first) {
      if (name.endsWith(".vue")) expect(() => assertVueSfcCompiles(source, name)).not.toThrow();
    }
  });

  it("projects models, cancelable details, context, lifecycle, and immutable facades", async () => {
    const output = await generateColorPicker();
    const root = output.get("ColorPickerRoot.vue")!;
    const context = output.get("ColorPickerContext.ts")!;
    const index = output.get("index.ts")!;
    const all = [...output.values()].join("\n");

    expect(compactCode(root)).toContain(compactCode("createColorPicker"));
    expect(compactCode(root)).toContain(compactCode('"update:modelValue"'));
    expect(compactCode(root)).toContain(compactCode('"update:format"'));
    expect(compactCode(root)).toContain(compactCode('owner.subscribe("valueChange"'));
    expect(compactCode(root)).toContain(compactCode("if (!active) return;"));
    expect(compactCode(root)).toContain(compactCode("MutationObserver"));
    expect(compactCode(root)).toContain(compactCode("owner.destroy()"));
    expect(context).toContain("InjectionKey<ColorPickerRootContextValue>");
    expect(context).toContain("projectColorPickerInitialPart");
    expect(index).toContain("parseColor");
    expect(index).toContain("createColorPickerInitialState");
    expect(all).not.toMatch(/rgbTo|hslTo|hsbTo|pointermove\s*=>|componentName[^\n]*color-picker/i);
    const adapter = await readFile(
      path.join(
        process.cwd(),
        "scripts/portable-runtime/renderers/framework-adapters/vue/adapter.ts",
      ),
      "utf8",
    );
    expect(adapter).not.toMatch(/componentName[^\n]*color-picker|color-picker[^\n]*componentName/i);
  });

  it("omits Vue-only unused loop aliases and private index imports", async () => {
    const repoRoot = await mkdtemp(path.join(os.tmpdir(), "starwind-vue-styled-color-picker-"));
    temporaryRoots.push(repoRoot);
    await generateSelectedVueStyledGroups({
      groups: ["color-picker"],
      outputDir: "styled",
      repoRoot,
    });

    const directory = path.join(repoRoot, "styled/color-picker");
    const input = await readFile(path.join(directory, "ColorPickerInput.vue"), "utf8");
    const editor = await readFile(path.join(directory, "ColorPickerDefaultEditor.vue"), "utf8");
    const index = await readFile(path.join(directory, "index.ts"), "utf8");

    expect(input).toContain('v-for="formatOption in normalizedFormats"');
    expect(input).not.toContain("formatIndex");
    expect(editor).toContain('v-for="swatch in normalizedSwatches"');
    expect(editor).not.toContain("swatchIndex");
    expect(index).not.toContain(
      'import ColorPickerDefaultEditor from "./ColorPickerDefaultEditor.vue"',
    );
    expect(index).toContain(
      'export type { ColorPickerDefaultEditorProps } from "./ColorPickerDefaultEditor.vue"',
    );
  });

  it("prints the styled Color Picker label props with today's English defaults", async () => {
    const repoRoot = await mkdtemp(path.join(os.tmpdir(), "starwind-vue-styled-color-picker-"));
    temporaryRoots.push(repoRoot);
    await generateSelectedVueStyledGroups({
      format: true,
      groups: ["color-picker"],
      outputDir: "styled",
      repoRoot,
    });
    const directory = path.join(repoRoot, "styled/color-picker");
    const read = (name: string) => readFile(path.join(directory, name), "utf8");
    const root = await read("ColorPicker.vue");
    for (const name of colorPickerLabelOptionProps) {
      const kebab = name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
      expect(root).toContain(`${name}?: string;`);
      expect(root.split(`:${kebab}="${name}"`)).toHaveLength(3);
    }
    expect(compactCode(root)).toContain(
      compactCode(
        "openLabel ?? (label ? `Open ${label.toLowerCase()} picker` : 'Open color picker')",
      ),
    );
    expect(root).not.toContain("editorLabel");
    expect(root).not.toContain("Color editor");
    expect(await read("ColorPickerContent.vue")).toContain('clearLabel = "Clear"');
    const editor = await read("ColorPickerDefaultEditor.vue");
    expect(editor).toContain('eyeDropperLabel = "Pick a color from the screen"');
    expect(editor).toContain('swatchesLabel = "Suggested colors"');
    expect(editor).toContain(':aria-label="eyeDropperLabel"');
    expect(editor).toContain(':aria-label="swatchesLabel"');
    expect(editor).toContain(':format-label="formatLabel"');
    expect(editor).toContain("{{ clearLabel }}");
    expect(editor).not.toContain("Clear color");
    const input = await read("ColorPickerInput.vue");
    expect(input).toContain('formatLabel = "Color format"');
    expect(input).toContain("{ 'aria-label': formatLabel }");
    expect(input).toContain(':aria-label="formatLabel"');
    expect(input).not.toContain("'Color format'");
  });

  async function generateColorPicker(): Promise<Map<string, string>> {
    const outputRoot = await mkdtemp(path.join(os.tmpdir(), "starwind-vue-color-picker-"));
    temporaryRoots.push(outputRoot);
    const entry = primitiveGeneratorRegistry.find(
      (candidate) => candidate.component === "color-picker",
    );
    if (!entry) throw new Error("Color Picker Primitive generator is missing.");
    await entry.generateTarget({
      componentHeader: createVueComponentHeader(GENERATED_BY),
      moduleHeader: createTsHeader(GENERATED_BY),
      outputRoot,
      target: "vue",
    });
    const directory = path.join(outputRoot, "color-picker");
    const prettierConfig =
      (await resolveConfig(path.join(process.cwd(), "prettier.config.mjs"))) ?? {};
    return new Map(
      await Promise.all(
        (await readdir(directory)).sort().map(async (name): Promise<[string, string]> => {
          const file = path.join(directory, name);
          return [
            name,
            await format(await readFile(file, "utf8"), { ...prettierConfig, filepath: file }),
          ];
        }),
      ),
    );
  }
});
