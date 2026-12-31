<script module lang="ts">
  import type { SvelteHTMLElements } from "svelte/elements";
  import type { VariantProps } from "tailwind-variants";
  import { cx } from "tailwind-variants";
  import { table } from "./variants.js";
  import { observeTableContainer } from "./table-container.js";

  export type TableProps = SvelteHTMLElements["table"] & VariantProps<typeof table> & { ref?: HTMLTableElement; "containerLabel"?: string; };
</script>

<script lang="ts">
  let {
    containerLabel,
    "class": className,
    ref = $bindable(),
    children,
    ...rest
  }: TableProps = $props();
</script>

<div
  data-slot={"table-container"}
  class={"relative w-full overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-outline"}
  {@attach observeTableContainer}
>
  <table
    class={table({ "class": cx(className) })}
    {...rest}
    data-sw-table-container-label={containerLabel}
    data-slot={"table"}
    bind:this={ref}
  >
    {@render children?.()}
  </table>
</div>
