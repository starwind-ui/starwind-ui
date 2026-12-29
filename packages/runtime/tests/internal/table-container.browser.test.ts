import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { observeTableContainer } from "../../src/internal/table-container";

describe("Table scroll container", () => {
  let destroy: () => void;

  afterEach(() => {
    destroy();
    document.body.replaceChildren();
  });

  function render() {
    document.body.innerHTML = `
      <button>Before</button>
      <div style="width: 200px; overflow-x: auto">
        <table style="width: 160px">
          <caption>Invoices</caption>
          <tbody><tr><td>Paid</td></tr></tbody>
        </table>
      </div>
      <button>After</button>
    `;
    const container = document.querySelector("div")!;
    const table = container.querySelector("table")!;
    destroy = observeTableContainer(container);
    return { container, table };
  }

  it("only adds a named tab stop while the table overflows horizontally", async () => {
    const { container, table } = render();
    const [before, after] = document.querySelectorAll("button");
    expect(container).not.toHaveAttribute("tabindex");
    expect(container).not.toHaveAttribute("role");
    before.focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(after);

    table.style.width = "500px";
    await expect.poll(() => container.tabIndex).toBe(0);
    expect(container).toHaveAttribute("role", "region");
    expect(container).toHaveAttribute("aria-label", "Invoices");
    before.focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(container);
    await userEvent.keyboard("{ArrowRight}");
    await expect.poll(() => container.scrollLeft).toBeGreaterThan(0);

    container.style.width = "600px";
    await expect.poll(() => container.hasAttribute("tabindex")).toBe(false);
    expect(container).not.toHaveAttribute("role");
    expect(container).not.toHaveAttribute("aria-label");
  });

  it("tracks descendant overflow even when the table and container keep their size", async () => {
    const { container, table } = render();
    table.style.tableLayout = "fixed";
    const cell = table.rows[0].cells[0];
    cell.innerHTML = "<style>.wide-content { width: 500px }</style><div>Paid</div>";
    const content = cell.querySelector("div")!;
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const width = table.offsetWidth;
    expect(container.scrollWidth).toBe(container.clientWidth);
    content.classList.add("wide-content");
    expect(container.scrollWidth).toBeGreaterThan(container.clientWidth);
    expect(table.offsetWidth).toBe(width);
    await expect.poll(() => container.tabIndex).toBe(0);
    expect(container).toHaveAttribute("aria-label", "Invoices");

    content.style.width = "80px";
    await expect.poll(() => container.hasAttribute("tabindex")).toBe(false);
    expect(container).not.toHaveAttribute("aria-label");
    expect(table.offsetWidth).toBe(width);
  });

  it("updates the region name without changing table semantics and cleans up on unmount", async () => {
    const { container, table } = render();
    container.style.width = "100px";
    await expect.poll(() => container.getAttribute("aria-label")).toBe("Invoices");
    table.caption!.textContent = "Orders";
    await expect.poll(() => container.getAttribute("aria-label")).toBe("Orders");
    table.caption!.remove();
    await expect.poll(() => container.getAttribute("aria-label")).toBe("Table");
    table.setAttribute("aria-label", "Expenses");
    await expect.poll(() => container.getAttribute("aria-label")).toBe("Expenses");
    table.setAttribute("data-container-label", "Custom table");
    await expect.poll(() => container.getAttribute("aria-label")).toBe("Custom table");
    table.setAttribute("aria-labelledby", "title");
    await expect.poll(() => container.getAttribute("aria-labelledby")).toBe("title");
    expect(container).not.toHaveAttribute("aria-label");
    destroy();
    expect(container).not.toHaveAttribute("tabindex");
    expect(container).not.toHaveAttribute("role");
    expect(container).not.toHaveAttribute("aria-labelledby");
    expect(table).toHaveAttribute("aria-label", "Expenses");
    expect(table).toHaveAttribute("aria-labelledby", "title");
  });
});
