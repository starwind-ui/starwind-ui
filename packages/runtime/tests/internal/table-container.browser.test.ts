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

  it("tracks intrinsic image width in a fixed layout and removes load listeners", async () => {
    const { container, table } = render();
    table.style.tableLayout = "fixed";
    const image = document.createElement("img");
    image.height = 20;
    image.alt = "";
    table.rows[0].cells[0].replaceChildren(image);
    const load = async (width: number) => {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="20"/>`;
      image.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
      await image.decode();
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    };
    await load(20);
    const width = table.offsetWidth;
    await load(500);
    expect(table.offsetWidth).toBe(width);
    expect(container.scrollWidth).toBeGreaterThan(container.clientWidth);
    expect(container.tabIndex).toBe(0);
    expect(container).toHaveAccessibleName("Invoices");
    await load(20);
    expect(container.scrollWidth).toBe(container.clientWidth);
    expect(container).not.toHaveAttribute("tabindex");
    destroy();
    await load(500);
    expect(container).not.toHaveAttribute("role");
    expect(container).not.toHaveAttribute("tabindex");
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
    table.setAttribute("data-sw-table-container-label", "Custom table");
    await expect.poll(() => container.getAttribute("aria-label")).toBe("Custom table");
    table.setAttribute("aria-labelledby", "title");
    await Promise.resolve();
    expect(container).toHaveAccessibleName("Custom table");
    const title = document.createElement("h2");
    title.id = "title";
    title.textContent = "Quarterly expenses";
    document.body.prepend(title);
    expect(container).toHaveAccessibleName("Custom table");
    table.removeAttribute("data-sw-table-container-label");
    await Promise.resolve();
    expect(container).toHaveAccessibleName("Quarterly expenses");
    title.remove();
    expect(container).toHaveAccessibleName("Expenses");
    destroy();
    expect(container).not.toHaveAttribute("tabindex");
    expect(container).not.toHaveAttribute("role");
    expect(container).not.toHaveAttribute("aria-labelledby");
    expect(table).toHaveAttribute("aria-label", "Expenses");
    expect(table).toHaveAttribute("aria-labelledby", "title");
  });
});
