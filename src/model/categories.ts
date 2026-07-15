import type { Category, CategoryMeta } from "./types";

/**
 * Category → display label + palette color. Colors are chosen for contrast on
 * the dark (#080b11) background and to stay distinguishable for the most common
 * forms of color-vision deficiency (blue/amber/green/red/purple/cyan spread).
 */
export const CATEGORIES: readonly CategoryMeta[] = [
  { category: "control-plane", label: "Control plane", color: "#4f9cff" },
  { category: "node", label: "Node", color: "#22d3ee" },
  { category: "workload", label: "Workloads", color: "#f59e0b" },
  {
    category: "service-networking",
    label: "Service & networking",
    color: "#34d399",
  },
  { category: "config-storage", label: "Config & storage", color: "#a78bfa" },
  {
    category: "access-control",
    label: "Access control (RBAC)",
    color: "#fb7185",
  },
];

const BY_CATEGORY: Record<Category, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((c) => [c.category, c]),
) as Record<Category, CategoryMeta>;

/** Look up the palette color for a category. */
export function categoryColor(category: Category): string {
  return BY_CATEGORY[category].color;
}

/** Look up the display label for a category. */
export function categoryLabel(category: Category): string {
  return BY_CATEGORY[category].label;
}
