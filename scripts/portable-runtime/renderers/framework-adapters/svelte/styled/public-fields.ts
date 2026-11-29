import type {
  StyledOutputComponent,
  StyledOutputRenderNode,
} from "../../../styled-output-model/index.js";
import { supportsSvelteScope } from "./scope.js";

/**
 * Prints type members for the contract fields that the Styled wrapper consumes itself, such as
 * `closeLabel`. A field that the wrapper forwards to a Primitive part keeps that part's type.
 */
export function svelteWrapperFieldMembers(
  component: StyledOutputComponent,
  primitive: string,
): string[] {
  const forwarded = new Set<string>();
  const visit = (nodes: StyledOutputRenderNode[]): void => {
    for (const node of nodes) {
      if (node.type === "primitive" && node.component === primitive)
        for (const attr of node.attrs) forwarded.add(attr.name);
      if ("children" in node) visit(node.children);
      if (node.type === "condition") {
        visit(node.then);
        visit(node.else);
      }
      if (node.type === "slot") visit(node.fallback);
    }
  };
  visit(component.render);
  return (component.props?.fields ?? [])
    .filter(
      (field) =>
        supportsSvelteScope(field.targetScopes) &&
        field.name !== "asChild" &&
        !forwarded.has(field.name),
    )
    .map((field) => `${field.name}${field.optional ? "?" : ""}: ${field.type};`);
}
