import { afterEach, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { observeTableContainer } from "../../src/internal/table-container";

afterEach(() => document.body.replaceChildren());

it("tracks ancestor styles that change overflow inside a fixed-width Table", async () => {
  document.body.innerHTML = `
    <style>.expanded .custom-cell { width: 500px }</style>
    <button id="before">Before</button>
    <section>
      <div id="wrapper" style="width:200px;overflow-x:auto">
        <table aria-label="Orders" data-sw-table-container-label="Order history" style="width:180px;table-layout:fixed">
          <tbody><tr><td><div class="custom-cell"><span>Custom content</span></div></td></tr></tbody>
        </table>
      </div>
    </section>
    <button id="after">After</button>`;
  const wrapper = document.getElementById("wrapper")!;
  const table = wrapper.querySelector("table")!;
  const parent = wrapper.parentElement!;
  const tabFromBefore = async () => {
    document.getElementById("before")!.focus();
    await userEvent.tab();
    return document.activeElement;
  };
  const destroy = observeTableContainer(wrapper);
  try {
    expect(await tabFromBefore()).toBe(document.getElementById("after"));
    parent.classList.add("expanded");
    expect(wrapper.clientWidth).toBe(200);
    expect(table.offsetWidth).toBe(180);
    expect(wrapper.scrollWidth).toBeGreaterThan(wrapper.clientWidth);
    await expect.poll(() => wrapper.tabIndex).toBe(0);
    expect(wrapper).toHaveAccessibleName("Order history");
    expect(table).toHaveAccessibleName("Orders");
    expect(await tabFromBefore()).toBe(wrapper);
    await userEvent.keyboard("{ArrowRight}");
    await expect.poll(() => wrapper.scrollLeft).toBeGreaterThan(0);
    parent.classList.remove("expanded");
    await expect.poll(() => wrapper.hasAttribute("tabindex")).toBe(false);
    expect(wrapper.scrollWidth).toBe(wrapper.clientWidth);
    expect(wrapper).not.toHaveAttribute("role");
    expect(await tabFromBefore()).toBe(document.getElementById("after"));
  } finally {
    destroy();
  }
});
