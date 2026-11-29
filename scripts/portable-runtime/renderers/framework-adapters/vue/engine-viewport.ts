import {
  carouselAxis,
  carouselConnectionType,
  carouselInputs,
  carouselLifecycle,
} from "../../shared-recipes/media/carousel.js";
import { projectVueAttributeAccess } from "./public-contract.js";

const VUE_TEMPLATE_ONLY_ATTRIBUTE_ACCESS = projectVueAttributeAccess([]);

import type {
  AdapterEngineViewportComponentProjection,
  AdapterEngineViewportFacts,
  AdapterEngineViewportIndexProjection,
  AdapterEngineViewportPartName,
} from "../types.js";

export function printVueEngineViewportComponent(
  family: AdapterEngineViewportComponentProjection,
): string {
  const facts = family.facts;
  if (family.part === "root") return printRoot(facts);
  if (family.part === "item") return printItem(facts);
  if (family.part === "previous" || family.part === "next") {
    return printControl(facts, family.part);
  }
  return printSimplePart(facts, family.part);
}

export function printVueEngineViewportIndex(family: AdapterEngineViewportIndexProjection): string {
  const facts = family.facts;
  const imports = facts.index.importMembers
    .map((member) =>
      member.name === facts.exports.root
        ? `import ${member.name}Component from "${member.from}.vue";`
        : `import ${member.name} from "${member.from}.vue";`,
    )
    .join("\n");
  const entries = facts.index.namespaceMembers
    .map((member) => `  ${member.key}: ${member.name},`)
    .join("\n");
  const exports = facts.index.importMembers.map((member) => member.name).join(", ");

  return `${imports}\nimport type { DefineComponent } from "vue";\nimport type { ${facts.exports.root}Props } from "./${facts.displayName}Types.js";\n\nconst ${facts.exports.root} = ${facts.exports.root}Component as unknown as DefineComponent<${facts.exports.root}Props>;\n\nconst ${facts.exports.namespace} = {\n${entries}\n};\n\nexport { ${facts.exports.namespace}, ${exports} };\nexport default ${facts.exports.namespace};\n\nexport type { ${facts.exports.root}Props } from "./${facts.displayName}Types.js";\nexport type { ${facts.index.typeExports.join(", ")} } from "${facts.index.typeExportSource}";\nexport { ${facts.index.valueExports.join(", ")} } from "${facts.index.valueExportSource}";\n`;
}

export function printVueEngineViewportTypes(facts: AdapterEngineViewportFacts): string {
  const props = facts.options;
  return `import type { ${facts.runtime.instanceType}, ${facts.runtime.optionsType} } from "${facts.runtime.importSource}";\n\nexport type ${facts.exports.root}Props = {\n  ${props.orientation.name}?: ${props.orientation.type};\n  ${props.opts.name}?: ${props.opts.type};\n  ${props.plugins.name}?: ${props.plugins.type};\n  ${props.setApi.name}?: ${props.setApi.type};\n};\n`;
}

function printRoot(facts: AdapterEngineViewportFacts): string {
  const props = facts.options;
  const root = facts.exports.root;

  return `<script setup lang="ts">
import {
  ${facts.runtime.factory},
  type ${facts.runtime.instanceType},
  type ${facts.runtime.optionsType},
} from "${facts.runtime.importSource}";
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import type { ${root}Props } from "./${facts.displayName}Types.js";

defineOptions({ inheritAttrs: false });

const rawProps = withDefaults(
  defineProps<{
    ${props.orientation.name}?: ${props.orientation.type};
    ${props.opts.name}?: unknown;
    ${props.plugins.name}?: unknown;
    ${props.setApi.name}?: ((api: unknown) => void) | undefined;
  }>(),
  {
  ${props.orientation.name}: ${props.orientation.defaultValue},
  ${props.opts.name}: () => (${props.opts.defaultValue}),
  },
);
const props = rawProps as ${root}Props;
const element = ref<HTMLDivElement | null>(null);
const connection: ${carouselConnectionType(facts)} = {};
let refreshRevision = 0;
${carouselLifecycle(facts, (name) => `props.${name}`)}

async function refreshAfterVueFlush(): Promise<void> {
  const revision = ++refreshRevision;
  await nextTick();
  if (revision !== refreshRevision) return;
  syncCarouselOptions();
}

defineExpose({ element });
onMounted(() => { if (element.value) connectCarousel(element.value); });
watch(
  () => [${carouselInputs(facts)
    .map((name) => `props.${name}`)
    .join(", ")}] as const,
  () => void refreshAfterVueFlush(),
  { flush: "post" },
);
watch(() => props.${props.setApi.name}, publishCarouselApi);
onBeforeUnmount(() => { refreshRevision += 1; disconnectCarousel(); });
</script>

<template>
  <${facts.parts.root.defaultElement}
    ref="element"
    ${facts.attrs.roledescription}="${facts.semantics.rootRoledescription}"
    v-bind="${VUE_TEMPLATE_ONLY_ATTRIBUTE_ACCESS.templateBinding}"
    ${facts.attrs.root}
    ${facts.attrs.role}="${facts.semantics.rootRole}"
    ${facts.attrs.autoInit}="${props.autoInit.falseValue}"
    :${facts.attrs.axis}="${carouselAxis(facts, (name) => `props.${name}`).replaceAll('"', "'")}"
    :${facts.attrs.opts}="JSON.stringify(props.${props.opts.name})"
  >
    <slot />
  </${facts.parts.root.defaultElement}>
</template>
`;
}

function printItem(facts: AdapterEngineViewportFacts): string {
  const part = facts.parts.item;
  return printElement(
    part.defaultElement,
    ` ${facts.attrs.item} ${facts.attrs.itemRole}="${facts.semantics.itemRole}"`,
    // A consumer aria-roledescription replaces the default, so it comes before the attributes.
    ` ${facts.attrs.itemRoledescription}="${facts.semantics.itemRoledescription}"`,
  );
}

function printControl(facts: AdapterEngineViewportFacts, partName: "next" | "previous"): string {
  const part = facts.parts[partName];
  const control = facts.controls[partName];
  return printElement(
    part.defaultElement,
    ` ${facts.attrs[partName]} ${control.typeAttribute}="${control.typeValue}"`,
  );
}

function printSimplePart(
  facts: AdapterEngineViewportFacts,
  partName: Exclude<AdapterEngineViewportPartName, "item" | "next" | "previous" | "root">,
): string {
  return printElement(facts.parts[partName].defaultElement, ` ${facts.attrs[partName]}`);
}

function printElement(tag: string, protectedAttributes: string, defaultAttributes = ""): string {
  return `<script setup lang="ts">
import { ref } from "vue";

defineOptions({ inheritAttrs: false });
const element = ref<HTMLElement | null>(null);
defineExpose({ element });
</script>

<template>
  <${tag} ref="element"${defaultAttributes} v-bind="${VUE_TEMPLATE_ONLY_ATTRIBUTE_ACCESS.templateBinding}"${protectedAttributes}><slot /></${tag}>
</template>
`;
}
