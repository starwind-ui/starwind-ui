/** The Table wrapper owns the scroll region. Keep ordinary tables out of the tab order. */
export function observeTableContainer(container: HTMLElement): () => void {
  const table = container.querySelector(":scope > table");
  if (!(table instanceof HTMLTableElement)) return () => {};

  function clear() {
    container.removeAttribute("tabindex");
    container.removeAttribute("role");
    container.removeAttribute("aria-label");
    container.removeAttribute("aria-labelledby");
  }

  const update = () => {
    if (container.scrollWidth <= container.clientWidth) {
      clear();
      return;
    }

    container.tabIndex = 0;
    container.setAttribute("role", "region");
    const label = table.getAttribute("data-sw-table-container-label")?.trim();
    const labelledBy = table.getAttribute("aria-labelledby")?.trim();
    if (!label && labelledBy) container.setAttribute("aria-labelledby", labelledBy);
    else container.removeAttribute("aria-labelledby");

    // A resolved ID reference takes precedence. Keep a name if its target disappears.
    container.setAttribute(
      "aria-label",
      label ||
        table.getAttribute("aria-label")?.trim() ||
        table.caption?.textContent?.trim() ||
        "Table",
    );
  };

  const resize = new ResizeObserver(update);
  resize.observe(container);
  resize.observe(table);
  // Intrinsic image size can change scrollWidth without resizing either observed box.
  container.addEventListener("load", update, true);
  container.addEventListener("error", update, true);
  const changes = new MutationObserver(update);
  // An ancestor selector can widen slotted content without resizing either observed box.
  const layoutAttributes = ["aria-expanded", "class", "data-state", "hidden", "style"];
  for (let node: HTMLElement | null = container; node; node = node.parentElement) {
    changes.observe(node, { attributeFilter: layoutAttributes });
  }
  changes.observe(table, {
    attributes: true,
    attributeFilter: [
      "aria-label",
      "aria-labelledby",
      "data-sw-table-container-label",
      ...layoutAttributes,
      "width",
    ],
    characterData: true,
    childList: true,
    subtree: true,
  });
  update();

  return () => {
    container.removeEventListener("load", update, true);
    container.removeEventListener("error", update, true);
    resize.disconnect();
    changes.disconnect();
    clear();
  };
}
