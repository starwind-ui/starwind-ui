<script module lang="ts">
  import type { SvelteHTMLElements } from "svelte/elements";
  import type { VariantProps } from "tailwind-variants";
  import { cx } from "tailwind-variants";
  import { createTable } from "@starwind-ui/svelte/table";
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

  function attachTable(element: HTMLDivElement): () => void {
    const instance = createTable(element, { containerLabel });
    return () => instance.destroy();
  }
</script>

<div
  data-slot={"table-container"}
  data-sw-table
  data-container-label={containerLabel}
  class={"relative w-full overflow-x-auto focus-visible:ring-outline/50 outline-none focus-visible:ring-[3px] focus-visible:outline-1"}
  {@attach attachTable}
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
