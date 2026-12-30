import { assertHTMLElement } from "../../internal/dom";
import { shared } from "../../internal/shared";

export type TableOptions = {
  containerLabel?: string;
};

export type TableInstance = {
  readonly root: HTMLElement;
  destroy(): void;
  refresh(): void;
  setContainerLabel(containerLabel: string | undefined): void;
};

const TABLE_ROOT_ATTRIBUTE = "data-sw-table";
const TABLE_CONTAINER_LABEL_ATTRIBUTE = "data-container-label";
const DEFAULT_CONTAINER_LABEL = "Table";

const instances = shared<WeakMap<HTMLElement, TableController>>("table");

export function createTable(root: HTMLElement, options: TableOptions = {}): TableInstance {
  assertHTMLElement(root, "createTable root");

  const existing = instances.get(root);
  if (existing) {
    if (options.containerLabel !== undefined) {
      existing.setContainerLabel(options.containerLabel);
    }
    return existing;
  }

  const instance = new TableController(root, options);
  instances.set(root, instance);
  return instance;
}

class TableController implements TableInstance {
  readonly root: HTMLElement;

  private readonly managesAriaLabel: boolean;
  private readonly managesRole: boolean;
  private readonly managesTabIndex: boolean;
  private readonly mutationObserver: MutationObserver;
  private readonly resizeObserver: ResizeObserver;
  private destroyed = false;
  private optionContainerLabel: string | undefined;
  private pendingUpdateFrame: number | undefined;

  constructor(root: HTMLElement, options: TableOptions) {
    this.root = root;
    this.optionContainerLabel = options.containerLabel;
    // Authored focus and naming attributes stay authored. The runtime only
    // toggles the attributes it owns, so plain HTML can opt out per attribute.
    this.managesTabIndex = !root.hasAttribute("tabindex");
    this.managesRole = !root.hasAttribute("role");
    this.managesAriaLabel = !root.hasAttribute("aria-label");
    this.mutationObserver = new MutationObserver(() => this.refresh());
    this.resizeObserver = new ResizeObserver(() => this.updateSoon());

    root.setAttribute(TABLE_ROOT_ATTRIBUTE, "");

    this.setupObservers();
    this.update();
  }

  destroy(): void {
    if (this.destroyed) return;

    this.cancelPendingUpdate();
    this.mutationObserver.disconnect();
    this.resizeObserver.disconnect();
    this.removeRegionAttributes();
    instances.delete(this.root);
    this.destroyed = true;
  }

  refresh(): void {
    if (this.destroyed) return;

    this.resizeObserver.disconnect();
    this.mutationObserver.disconnect();
    this.setupObservers();
    this.updateSoon();
  }

  setContainerLabel(containerLabel: string | undefined): void {
    if (this.optionContainerLabel === containerLabel) return;

    this.optionContainerLabel = containerLabel;
    this.update();
  }

  private setupObservers(): void {
    this.resizeObserver.observe(this.root);

    const table = getTableElement(this.root);
    if (table) {
      this.resizeObserver.observe(table);
    }

    this.mutationObserver.observe(this.root, {
      attributeFilter: [TABLE_CONTAINER_LABEL_ATTRIBUTE],
      attributes: true,
      characterData: true,
      childList: true,
      subtree: true,
    });
  }

  private updateSoon(): void {
    if (this.destroyed || this.pendingUpdateFrame !== undefined) return;

    this.pendingUpdateFrame = requestAnimationFrame(() => {
      this.pendingUpdateFrame = undefined;
      if (!this.destroyed) this.update();
    });
  }

  private cancelPendingUpdate(): void {
    if (this.pendingUpdateFrame === undefined) return;

    cancelAnimationFrame(this.pendingUpdateFrame);
    this.pendingUpdateFrame = undefined;
  }

  private update(): void {
    if (this.destroyed) return;

    // A fitting table gets no tab stop and no landmark. The labelled region
    // exists only while the container actually scrolls sideways, matching
    // the ScrollArea overflow check and its one pixel tolerance.
    const overflowing = this.root.scrollWidth > this.root.clientWidth + 1;

    if (!overflowing) {
      this.removeRegionAttributes();
      return;
    }

    if (this.managesTabIndex) {
      this.root.tabIndex = 0;
    }
    if (this.managesRole) {
      this.root.setAttribute("role", "region");
    }
    if (this.managesAriaLabel) {
      this.root.setAttribute("aria-label", this.getContainerLabel());
    }
  }

  private removeRegionAttributes(): void {
    if (this.managesTabIndex) {
      this.root.removeAttribute("tabindex");
    }
    if (this.managesRole) {
      this.root.removeAttribute("role");
    }
    if (this.managesAriaLabel) {
      this.root.removeAttribute("aria-label");
    }
  }

  private getContainerLabel(): string {
    const label =
      this.optionContainerLabel ?? this.root.getAttribute(TABLE_CONTAINER_LABEL_ATTRIBUTE);

    return label?.trim() ? label : DEFAULT_CONTAINER_LABEL;
  }
}

function getTableElement(root: HTMLElement): HTMLElement | undefined {
  const table = root.querySelector(":scope > table") ?? root.firstElementChild;

  return table instanceof HTMLElement ? table : undefined;
}
