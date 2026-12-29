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
    const labelledBy = table.getAttribute("aria-labelledby")?.trim();
    if (labelledBy) {
      container.setAttribute("aria-labelledby", labelledBy);
      container.removeAttribute("aria-label");
    } else {
      container.removeAttribute("aria-labelledby");
      container.setAttribute(
        "aria-label",
        table.getAttribute("data-container-label")?.trim() ||
          table.getAttribute("aria-label")?.trim() ||
          table.caption?.textContent?.trim() ||
          "Table",
      );
    }
  };

  const resize = new ResizeObserver(update);
  resize.observe(container);
  resize.observe(table);
  const changes = new MutationObserver(update);
  changes.observe(table, {
    attributes: true,
    attributeFilter: [
      "aria-label",
      "aria-labelledby",
      "class",
      "data-container-label",
      "hidden",
      "style",
      "width",
    ],
    characterData: true,
    childList: true,
    subtree: true,
  });
  update();

  return () => {
    resize.disconnect();
    changes.disconnect();
    clear();
  };
}
