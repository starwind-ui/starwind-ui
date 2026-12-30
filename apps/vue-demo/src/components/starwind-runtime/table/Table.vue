<script setup lang="ts">
import { createTable } from "@starwind-ui/vue/table";
import type { ClassValue, VariantProps } from "tailwind-variants";
import { type HTMLAttributes, onBeforeUnmount, onMounted, ref } from "vue";
import { table } from "./variants";

defineOptions({ inheritAttrs: false });

export type TableProps = Omit<HTMLAttributes, "class" | "containerLabel"> &
  VariantProps<typeof table> & {
    containerLabel?: string;
    class?: ClassValue;
  };
type TableDeclaredProps = {
  containerLabel?: string;
  class?: ClassValue;
} & /* @vue-ignore */ TableProps;
const { containerLabel = "Table", class: className } = defineProps<TableDeclaredProps>();
defineSlots<{
  default?: () => unknown;
}>();
const element = ref<HTMLTableElement | null>(null);
defineExpose({ element });

let tableInstance: ReturnType<typeof createTable> | undefined;
onMounted(() => {
  const container = element.value?.parentElement;
  if (container) tableInstance = createTable(container, { containerLabel });
});
onBeforeUnmount(() => {
  tableInstance?.destroy();
});
</script>

<template>
  <div
    data-slot="table-container"
    data-sw-table
    :data-container-label="containerLabel"
    class="focus-visible:ring-outline/50 relative w-full overflow-x-auto outline-none focus-visible:ring-[3px] focus-visible:outline-1"
  >
    <table ref="element" :class="table({ class: className })" v-bind="$attrs" data-slot="table">
      <slot />
    </table>
  </div>
</template>
