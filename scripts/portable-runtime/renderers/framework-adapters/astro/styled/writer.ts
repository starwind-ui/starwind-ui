import path from "node:path";

import type { StyledAdapterContract } from "../../../../contracts/styled/types.js";
import { tableContainerSource, writeGeneratedFile } from "../../../shared.js";
import {
  getStyledOutputTypeParameters,
  projectStyledOutputModel,
  type StyledOutputComponent,
  type StyledOutputComponentGroup,
} from "../../../styled-output-model/index.js";
import { moveAstroElementSpreadsFirst } from "../spread-attribute-order.js";
import { projectAstroColorPickerComponent } from "./color-picker-projection.js";
import { ASTRO_FRAMEWORK } from "./constants.js";
import { isForFramework } from "./formatting.js";
import { renderComponentImports } from "./imports.js";
import { renderIndex } from "./index-output.js";
import { applyAstroNativeModel } from "./native-model.js";
import { getAstroPrimitiveAliases, getRuntimeImportRewriteContext } from "./primitive-helpers.js";
import {
  renderClientScript,
  renderDestructure,
  renderProps,
  renderVariables,
} from "./props-client.js";
import { renderNodes } from "./render-tree.js";
import { renderVariants } from "./variants.js";

export type GenerateStarwindAstroWrappersOptions = {
  contracts: StyledAdapterContract[];
  generatedBy: string;
  outputRoot: string;
  primitiveImportBase?: string;
  primitiveOutputRoot: string;
};

export async function generateStarwindAstroWrappers({
  contracts,
  outputRoot,
  primitiveImportBase,
  primitiveOutputRoot,
}: GenerateStarwindAstroWrappersOptions): Promise<void> {
  const astroHeader = "---\n";
  const tsHeader = "";
  const targetContracts = contracts.filter((contract) => isForFramework(contract, ASTRO_FRAMEWORK));
  const outputModel = projectStyledOutputModel(targetContracts);

  await Promise.all(
    outputModel.componentGroups.map((group) =>
      generateStyledOutputComponentGroup(
        group,
        outputRoot,
        primitiveOutputRoot,
        primitiveImportBase,
        astroHeader,
        tsHeader,
      ),
    ),
  );
}

// Component group writing.
async function generateStyledOutputComponentGroup(
  group: StyledOutputComponentGroup,
  outputRoot: string,
  primitiveOutputRoot: string,
  primitiveImportBase: string | undefined,
  astroHeader: string,
  tsHeader: string,
): Promise<void> {
  const dir = path.join(outputRoot, group.component);
  const writes: Array<Promise<void>> = [
    ...group.components.map((component) =>
      writeGeneratedFile(
        dir,
        component.sourceFileName ?? `${component.exportName}.astro`,
        renderComponent(
          group,
          component,
          outputRoot,
          dir,
          primitiveOutputRoot,
          primitiveImportBase,
          astroHeader,
        ),
      ),
    ),
    writeGeneratedFile(
      dir,
      "index.ts",
      renderIndex(group, tsHeader, { directory: dir, primitiveImportBase, primitiveOutputRoot }),
    ),
  ];

  if (group.variants.length > 0 || (group.variantAliases ?? []).length > 0) {
    writes.push(writeGeneratedFile(dir, "variants.ts", renderVariants(group, tsHeader)));
  }

  if (group.component === "table") {
    writes.push(writeGeneratedFile(dir, "table-container.ts", tableContainerSource()));
  }
  if (group.styles) {
    writes.push(
      writeGeneratedFile(
        dir,
        group.styles.sourceFileName ?? "styles.css",
        `${group.styles.content.map((line) => line.trimEnd()).join("\n")}\n`,
      ),
    );
  }

  await Promise.all(writes);
}

function renderComponent(
  group: StyledOutputComponentGroup,
  component: StyledOutputComponent,
  outputRoot: string,
  dir: string,
  primitiveOutputRoot: string,
  primitiveImportBase: string | undefined,
  astroHeader: string,
): string {
  if (group.component === "color-picker") {
    component = projectAstroColorPickerComponent(component);
  }
  const primitiveAliases = getAstroPrimitiveAliases(component);
  const runtimeImportContext = getRuntimeImportRewriteContext(component, primitiveImportBase);
  const imports = renderComponentImports(
    group,
    component,
    outputRoot,
    dir,
    primitiveOutputRoot,
    primitiveImportBase,
    runtimeImportContext,
  );
  const props = renderProps(
    component.props,
    runtimeImportContext,
    getStyledOutputTypeParameters(component),
  );
  const destructure = renderDestructure(component.destructure);
  const variables = renderVariables(component.variables ?? [], ASTRO_FRAMEWORK);
  const script = [imports, props, destructure, variables].filter(Boolean).join("\n\n");
  applyAstroNativeModel(component);
  let renderedNodes = renderNodes(component.render, 0, primitiveAliases);
  if (group.component === "color-picker" && component.exportName === "ColorPicker") {
    renderedNodes = renderColorPickerRootSlots(renderedNodes);
  }
  const clientScript = renderClientScript(component, runtimeImportContext);

  return moveAstroElementSpreadsFirst(`${astroHeader}${script}
---

${renderedNodes}
${clientScript}
`);
}

function renderColorPickerRootSlots(renderedNodes: string): string {
  let replacements = 0;
  const projected = renderedNodes.replace(
    /^(\s*)<slot>\n([\s\S]*?)^\1<\/slot>\n\n(\1<ColorPickerPrimitive\.HiddenInput[\s\S]*?^\1\/>)$/gm,
    (_match, indent: string, fallback: string, hiddenInput: string) => {
      replacements += 1;
      const inner = `${indent}  `;
      const nested = `${inner}  `;
      return `${indent}{async (initial: import("@starwind-ui/astro/color-picker").ColorPickerRenderProjection) => (
${inner}<>
${nested}{Astro.slots.has("default") ? (
${nested}  <Fragment set:html={await Astro.slots.render("default", [initial])} />
${nested}) : (
${nested}  <>
${fallback}
${nested}  </>
${nested})}
${hiddenInput}
${inner}</>
${indent})}`;
    },
  );

  if (replacements !== 2) {
    throw new Error(
      `Expected two ColorPicker Primitive root slot projections, received ${replacements}.`,
    );
  }

  return projected;
}
