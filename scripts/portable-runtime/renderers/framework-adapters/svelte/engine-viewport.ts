import {
  carouselAxis,
  carouselConnectionType,
  carouselInputs,
  carouselLifecycle,
} from "../../shared-recipes/media/carousel.js";
import type {
  AdapterComponentFile,
  AdapterEngineViewportFacts,
  AdapterEngineViewportPartName,
  AdapterIndexFile,
  AdapterPrintedFile,
} from "../types.js";
import { printSvelteRefAttachment } from "./attachments.js";

export function printSvelteEngineViewportIndex(file: AdapterIndexFile): AdapterPrintedFile {
  const family = file.family;
  if (family?.kind !== "engine-viewport") {
    throw new TypeError("Svelte engine-viewport index requires engine-viewport facts.");
  }
  const { facts } = family;
  const imports = facts.index.importMembers
    .map(({ from, name }) => `import ${name} from "${from}.svelte";`)
    .join("\n");
  const members = facts.index.namespaceMembers
    .map(({ key, name }) => `  ${key}: ${name},`)
    .join("\n");
  const exports = facts.index.importMembers.map(({ name }) => name).join(",\n  ");
  return {
    contents: `
${imports}

const ${facts.exports.namespace} = {
${members}
};

export {
  ${facts.exports.namespace},
  ${exports},
};

export default ${facts.exports.namespace};

export type { ${facts.index.typeExports.join(", ")} } from "${facts.index.typeExportSource}";
export { ${facts.index.valueExports.join(", ")} } from "${facts.index.valueExportSource}";
`,
    path: file.path,
  };
}

export function printSvelteEngineViewportComponent(file: AdapterComponentFile): AdapterPrintedFile {
  const family = file.component.family;
  if (family?.kind !== "engine-viewport") {
    throw new TypeError("Svelte engine-viewport projection requires engine-viewport facts.");
  }
  const contents =
    family.part === "root"
      ? printRoot(family.facts)
      : family.part === "item"
        ? printItem(family.facts)
        : family.part === "previous" || family.part === "next"
          ? printControl(family.facts, family.part)
          : printSimplePart(family.facts, family.part);
  return { contents, path: `${file.path}.svelte` };
}

function printRoot(facts: AdapterEngineViewportFacts): string {
  const props = facts.options;
  return `<script lang="ts">
  import { ${facts.runtime.factory}, type ${facts.runtime.instanceType}, type ${facts.runtime.optionsType} } from "${facts.runtime.importSource}";
  import { untrack, type Snippet } from "svelte";
  import type { Attachment } from "svelte/attachments";
  import type { HTMLAttributes } from "svelte/elements";

  type Props = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
    children?: Snippet;
    ${props.orientation.name}?: ${props.orientation.type};
    ${props.opts.name}?: ${props.opts.type};
    ${props.plugins.name}?: ${props.plugins.type};
    ${props.setApi.name}?: ${props.setApi.type};
    ref?: (element: HTMLDivElement | null) => void;
  };

  let { children, ${props.orientation.name} = ${props.orientation.defaultValue}, ${props.opts.name} = ${props.opts.defaultValue}, ${props.plugins.name}, ${props.setApi.name}, ref, ...rest }: Props = $props();

  const connection: ${carouselConnectionType(facts)} = {};
  ${carouselLifecycle(facts, (name) => name).replaceAll("\n", "\n  ")}
  const attachRuntime: Attachment<HTMLDivElement> = (root) => {
    untrack(() => connectCarousel(root));
    $effect(() => {
      ${carouselInputs(facts)
        .map((name) => `void ${name};`)
        .join(" ")}
      untrack(syncCarouselOptions);
    });
    $effect(() => {
      void ${props.setApi.name};
      untrack(publishCarouselApi);
    });
    return disconnectCarousel;
  };
${printSvelteRefAttachment("HTMLDivElement")}
</script>

<${facts.parts.root.defaultElement}
  ${facts.attrs.roledescription}="${facts.semantics.rootRoledescription}"
  {...rest}
  ${facts.attrs.root}=""
  ${facts.attrs.role}="${facts.semantics.rootRole}"
  ${facts.attrs.autoInit}="${props.autoInit.falseValue}"
  ${facts.attrs.axis}={${carouselAxis(facts, (name) => name)}}
  ${facts.attrs.opts}={JSON.stringify(${props.opts.name})}
  data-sw-part="${facts.parts.root.name}"
  {@attach attachRuntime}
  {@attach attachRef}
>
  {@render children?.()}
</${facts.parts.root.defaultElement}>
`;
}

function printItem(facts: AdapterEngineViewportFacts): string {
  return printPart(
    facts,
    "item",
    `${facts.attrs.item}=""\n  ${facts.attrs.itemRole}="${facts.semantics.itemRole}"`,
    // A consumer aria-roledescription replaces the default, so it comes before the rest props.
    `${facts.attrs.itemRoledescription}="${facts.semantics.itemRoledescription}"`,
  );
}

function printControl(facts: AdapterEngineViewportFacts, partName: "next" | "previous"): string {
  const control = facts.controls[partName];
  return printPart(
    facts,
    partName,
    `${facts.attrs[partName]}=""\n  ${control.typeAttribute}="${control.typeValue}"`,
  );
}

function printSimplePart(
  facts: AdapterEngineViewportFacts,
  partName: Exclude<AdapterEngineViewportPartName, "item" | "next" | "previous" | "root">,
): string {
  return printPart(facts, partName, `${facts.attrs[partName]}=""`);
}

function printPart(
  facts: AdapterEngineViewportFacts,
  partName: Exclude<AdapterEngineViewportPartName, "root">,
  attributes: string,
  defaultAttributes = "",
): string {
  const part = facts.parts[partName];
  const isButton = part.defaultElement === "button";
  const elementType = isButton ? "HTMLButtonElement" : "HTMLDivElement";
  const htmlType = isButton ? "HTMLButtonAttributes" : "HTMLAttributes<HTMLDivElement>";
  const htmlImport = isButton ? "HTMLButtonAttributes" : "HTMLAttributes";
  return `<script lang="ts">
  import { untrack, type Snippet } from "svelte";
  import type { Attachment } from "svelte/attachments";
  import type { ${htmlImport} } from "svelte/elements";

  type Props = Omit<${htmlType}, "children"> & { children?: Snippet; ref?: (element: ${elementType} | null) => void };
  let { children, ref, ...rest }: Props = $props();
${printSvelteRefAttachment(elementType)}
</script>

<${part.defaultElement}${defaultAttributes ? ` ${defaultAttributes}` : ""} {...rest} ${attributes} data-sw-part="${part.name}" {@attach attachRef}>
  {@render children?.()}
</${part.defaultElement}>
`;
}
