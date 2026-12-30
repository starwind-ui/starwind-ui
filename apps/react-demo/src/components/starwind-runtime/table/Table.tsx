"use client";

import { createTable } from "@starwind-ui/react/table";
import * as React from "react";
import type { VariantProps } from "tailwind-variants";
import { table } from "./variants";

export type TableProps = React.ComponentPropsWithoutRef<"table"> &
  VariantProps<typeof table> & {
    containerLabel?: string;
    ref?: React.Ref<HTMLTableElement>;
  };

function Table(props: TableProps) {
  const { containerLabel = "Table", ref, className, children, ...rest } = props;

  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const instance = createTable(container, { containerLabel });
    return () => instance.destroy();
  }, []);

  return (
    <div
      data-slot="table-container"
      data-sw-table
      data-container-label={containerLabel}
      ref={containerRef}
      className="focus-visible:ring-outline/50 relative w-full overflow-x-auto outline-none focus-visible:ring-[3px] focus-visible:outline-1"
    >
      <table className={table({ class: className })} {...rest} ref={ref} data-slot="table">
        {children}
      </table>
    </div>
  );
}

export default Table;
