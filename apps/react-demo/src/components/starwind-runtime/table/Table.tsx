"use client";

import * as React from "react";
import type { VariantProps } from "tailwind-variants";
import { observeTableContainer } from "./table-container";
import { table } from "./variants";

export type TableProps = React.ComponentPropsWithoutRef<"table"> &
  VariantProps<typeof table> & {
    containerLabel?: string;
    ref?: React.Ref<HTMLTableElement>;
  };

function Table(props: TableProps) {
  const { containerLabel, ref, className, children, ...rest } = props;

  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (containerRef.current) return observeTableContainer(containerRef.current);
  }, []);

  return (
    <div
      data-slot="table-container"
      ref={containerRef}
      className="focus-visible:outline-outline relative w-full overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2"
    >
      <table
        className={table({ class: className })}
        {...rest}
        ref={ref}
        data-sw-table-container-label={containerLabel}
        data-slot="table"
      >
        {children}
      </table>
    </div>
  );
}

export default Table;
