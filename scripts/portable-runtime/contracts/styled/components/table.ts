import { LOGICAL_CLASS_TAILWIND_MERGE_REQUIREMENT } from "../package-requirements.js";
import type { StyledAdapterContract, StyledComponentContract } from "../types.js";

type TablePartOptions = {
  exportName: string;
  htmlElement: string;
  refType: string;
  role?: string;
  slot: string;
  tag: string;
  variant: string;
};

function tablePart({
  exportName,
  htmlElement,
  refType,
  role,
  slot,
  tag,
  variant,
}: TablePartOptions): StyledComponentContract {
  return {
    exportName,
    forwardRef: { frameworks: ["vue"], targetType: refType },
    props: {
      extends: [{ type: "htmlAttributes", element: htmlElement }],
      fields: [
        {
          name: "ref",
          optional: true,
          type: `React.Ref<${refType}>`,
          frameworks: ["react"],
        },
      ],
    },
    destructure: {
      props: [
        { name: "ref", frameworks: ["react"] },
        { name: "class", alias: "className" },
      ],
      rest: "rest",
    },
    render: [
      {
        type: "element",
        tag,
        attrs: [
          ...(role ? [{ name: "role", value: { type: "literal", value: role } } as const] : []),
          {
            name: "class",
            value: {
              type: "classVariant",
              variant,
              args: { class: "className" },
            },
          },
          { name: "spread", value: { type: "variable", name: "rest" } },
          { name: "ref", value: { type: "variable", name: "ref" }, frameworks: ["react"] },
          { name: "data-slot", value: { type: "literal", value: slot } },
        ],
        children: [{ type: "slot" }],
      },
    ],
  };
}

export const tableStyledContract: StyledAdapterContract = {
  component: "table",
  dependencies: { packages: [LOGICAL_CLASS_TAILWIND_MERGE_REQUIREMENT] },
  publicExports: [
    "Table",
    "TableBody",
    "TableCaption",
    "TableCell",
    "TableFoot",
    "TableHead",
    "TableHeader",
    "TableRow",
  ],
  defaultExport: {
    Root: "Table",
    Body: "TableBody",
    Caption: "TableCaption",
    Cell: "TableCell",
    Foot: "TableFoot",
    Head: "TableHead",
    Header: "TableHeader",
    Row: "TableRow",
  },
  variantCollectionName: "TableVariants",
  variants: {
    table: {
      base: "w-full caption-bottom text-sm",
    },
    tableBody: {
      base: "[&_tr:last-child]:border-0",
    },
    tableCaption: {
      base: "text-muted-foreground mt-4 text-sm",
    },
    tableCell: {
      base: "p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pe-0 [&>[role=checkbox]]:translate-y-[2px]",
    },
    tableFoot: {
      base: "bg-muted/50 border-t font-medium [&>tr]:last:border-b-0",
    },
    tableHead: {
      base: "text-muted-foreground h-10 px-2 text-start align-middle font-medium whitespace-nowrap [&:has([role=checkbox])]:pe-0 [&>[role=checkbox]]:translate-y-[2px]",
    },
    tableHeader: {
      base: "[&_tr]:border-b",
    },
    tableRow: {
      base: "hover:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors",
    },
  },
  components: [
    {
      exportName: "Table",
      imports: [
        {
          type: "named",
          importName: "observeTableContainer",
          source: "./table-container",
          frameworks: ["react", "vue"],
        },
      ],
      client: {
        wrapperRef: { name: "containerRef", targetType: "HTMLDivElement" },
        astroScript: [
          '  import { observeTableContainer } from "./table-container.js";',
          "",
          '  const selector = "[data-sw-table-container]";',
          "  const tables = new Map<HTMLElement, { table: HTMLTableElement; parents: HTMLElement[]; destroy: () => void }>();",
          "",
          "  function connect(root: HTMLElement) {",
          '    const table = root.querySelector<HTMLTableElement>(":scope > table");',
          "    const current = tables.get(root);",
          "    const parents: HTMLElement[] = [];",
          "    for (let node = root.parentElement; node; node = node.parentElement) parents.push(node);",
          "    // A connected move can change the observed ancestors without changing either box.",
          "    if (current && current.table === table && current.parents.length === parents.length &&",
          "        parents.every((parent, index) => current.parents[index] === parent)) return;",
          "",
          "    current?.destroy();",
          "    if (table) tables.set(root, { table, parents, destroy: observeTableContainer(root) });",
          "    else tables.delete(root);",
          "  }",
          "",
          "  const updates = new MutationObserver((records) => {",
          "    for (const [root, current] of tables) {",
          "      if (!document.contains(root)) {",
          "        current.destroy();",
          "        tables.delete(root);",
          "      }",
          "    }",
          "    for (const record of records) {",
          "      const target = record.target;",
          "      if (target instanceof HTMLElement && target.matches(selector) && document.contains(target)) {",
          "        connect(target);",
          "      }",
          "      for (const node of record.addedNodes) {",
          "        if (!(node instanceof HTMLElement) || !document.contains(node)) continue;",
          "        if (node.matches(selector)) connect(node);",
          "        node.querySelectorAll<HTMLElement>(selector).forEach(connect);",
          "      }",
          "    }",
          "  });",
          "",
          "  function setupTables() {",
          "    document.querySelectorAll<HTMLElement>(selector).forEach(connect);",
          "    updates.observe(document, { childList: true, subtree: true });",
          "  }",
          "",
          "  setupTables();",
          '  document.addEventListener("astro:after-swap", setupTables);',
          '  document.addEventListener("starwind:init", setupTables);',
          '  document.addEventListener("astro:before-swap", () => {',
          "    updates.disconnect();",
          "    for (const current of tables.values()) current.destroy();",
          "    tables.clear();",
          "  });",
        ],
        reactEffect: [
          "if (containerRef.current) return observeTableContainer(containerRef.current);",
        ],
      },
      forwardRef: { frameworks: ["vue"], targetType: "HTMLTableElement" },
      props: {
        extends: [
          { type: "htmlAttributes", element: "table" },
          { type: "variantProps", variant: "table" },
        ],
        fields: [
          { name: "containerLabel", optional: true, type: "string" },
          {
            name: "ref",
            optional: true,
            type: "React.Ref<HTMLTableElement>",
            frameworks: ["react"],
          },
        ],
      },
      destructure: {
        props: [
          { name: "containerLabel" },
          { name: "ref", frameworks: ["react"] },
          { name: "class", alias: "className" },
        ],
        rest: "rest",
      },
      render: [
        {
          type: "element",
          tag: "div",
          attrs: [
            { name: "data-slot", value: { type: "literal", value: "table-container" } },
            {
              name: "data-sw-table-container",
              value: { type: "literal", value: "" },
              frameworks: ["astro"],
            },
            {
              name: "ref",
              value: { type: "variable", name: "containerRef" },
              frameworks: ["react"],
            },
            {
              name: "class",
              value: {
                type: "literal",
                value:
                  "relative w-full overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-outline",
              },
            },
          ],
          children: [
            {
              type: "element",
              tag: "table",
              attrs: [
                {
                  name: "class",
                  value: {
                    type: "classVariant",
                    variant: "table",
                    args: { class: "className" },
                  },
                },
                { name: "spread", value: { type: "variable", name: "rest" } },
                { name: "ref", value: { type: "variable", name: "ref" }, frameworks: ["react"] },
                {
                  name: "data-sw-table-container-label",
                  value: { type: "variable", name: "containerLabel" },
                },
                { name: "data-slot", value: { type: "literal", value: "table" } },
              ],
              children: [{ type: "slot" }],
            },
          ],
        },
      ],
    },
    tablePart({
      exportName: "TableHeader",
      htmlElement: "thead",
      refType: "HTMLTableSectionElement",
      slot: "table-header",
      tag: "thead",
      variant: "tableHeader",
    }),
    tablePart({
      exportName: "TableBody",
      htmlElement: "tbody",
      refType: "HTMLTableSectionElement",
      slot: "table-body",
      tag: "tbody",
      variant: "tableBody",
    }),
    tablePart({
      exportName: "TableFoot",
      htmlElement: "tfoot",
      refType: "HTMLTableSectionElement",
      slot: "table-foot",
      tag: "tfoot",
      variant: "tableFoot",
    }),
    tablePart({
      exportName: "TableRow",
      htmlElement: "tr",
      refType: "HTMLTableRowElement",
      slot: "table-row",
      tag: "tr",
      variant: "tableRow",
    }),
    tablePart({
      exportName: "TableHead",
      htmlElement: "th",
      refType: "HTMLTableCellElement",
      slot: "table-head",
      tag: "th",
      variant: "tableHead",
    }),
    tablePart({
      exportName: "TableCell",
      htmlElement: "td",
      refType: "HTMLTableCellElement",
      slot: "table-cell",
      tag: "td",
      variant: "tableCell",
    }),
    tablePart({
      exportName: "TableCaption",
      htmlElement: "caption",
      refType: "HTMLTableCaptionElement",
      slot: "table-caption",
      tag: "caption",
      variant: "tableCaption",
    }),
  ],
};
