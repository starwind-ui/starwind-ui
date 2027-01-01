<script setup lang="ts">
import type { ClassValue, VariantProps } from "tailwind-variants";
import { type HTMLAttributes, onBeforeUnmount, onMounted, ref } from "vue";
import { observeTableContainer } from "./table-container";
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
const { containerLabel, class: className } = defineProps<TableDeclaredProps>();
defineSlots<{
  default?: () => unknown;
}>();
const element = ref<HTMLTableElement | null>(null);
defineExpose({ element });

let destroy: (() => void) | undefined;

onMounted(() => {
  if (element.value?.parentElement) destroy = observeTableContainer(element.value.parentElement);
});

onBeforeUnmount(() => destroy?.());
</script>

<template>
  <div
    data-slot="table-container"
    class="focus-visible:outline-outline relative w-full overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2"
  >
    <table
      ref="element"
      :class="table({ class: className })"
      v-bind="$attrs"
      :data-sw-table-container-label="containerLabel"
      data-slot="table"
    >
      <slot />
    </table>
  </div>
</template>
