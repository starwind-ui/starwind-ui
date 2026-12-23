<script module lang="ts">
  import type { SvelteHTMLElements } from "svelte/elements";
  import type { VariantProps } from "tailwind-variants";
  import { cx } from "tailwind-variants";
  import { table } from "./variants.js";

  export type TableProps = SvelteHTMLElements["table"] & VariantProps<typeof table> & { ref?: HTMLTableElement; "containerLabel"?: string; };
</script>

<script lang="ts">
  let {
    containerLabel = "Table",
    "class": className,
    ref = $bindable(),
    children,
    ...rest
  }: TableProps = $props();
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex (The labelled region scrolls sideways, so keyboard users need it in the Tab order.) -->
<div
  data-slot={"table-container"}
  role={"region"}
  aria-label={containerLabel}
  tabindex={0}
  class={"relative w-full overflow-x-auto focus-visible:ring-outline/50 outline-none focus-visible:ring-[3px] focus-visible:outline-1"}
>
  <table
    class={table({ "class": cx(className) })}
    {...rest}
    data-slot={"table"}
    bind:this={ref}
  >
    {@render children?.()}
  </table>
</div>
