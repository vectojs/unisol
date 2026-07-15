/**
 * Unisol domain model — a curated, conceptual knowledge graph of core
 * Kubernetes resources and control-plane components.
 *
 * This is deliberately a *conceptual* graph baked in at build time, not a live
 * cluster dump: the deployed site has no cluster access. The shapes here are
 * intentionally decoupled from `@vectojs/graph3d`'s render types so the model
 * layer stays pure TypeScript (unit-testable with `bun test`, no Three.js).
 * `src/model/graph.ts` projects these into `GraphData` for the renderer.
 */

/** Stable identifier for a concept node (matches the Kubernetes kind/component name). */
export type ConceptId = string;

/**
 * Which layer of the Kubernetes architecture a concept belongs to. Drives the
 * node color palette and the legend grouping in the overlay.
 */
export type Category =
  | "control-plane"
  | "node"
  | "workload"
  | "service-networking"
  | "config-storage"
  | "access-control";

/** A relationship kind between two concepts, shown in the info panel. */
export type RelationKind =
  | "manages" // controller owns/creates the target (Deployment manages ReplicaSet)
  | "routes-to" // network path (Service routes-to Pod)
  | "mounts" // Pod consumes a config/storage object
  | "schedules" // scheduler places a Pod onto a Node
  | "grants" // RBAC binding grants a role
  | "watches" // control-plane component reconciles a resource
  | "stores"; // persistence relationship

/** A single concept in the knowledge graph. */
export interface ConceptNode {
  readonly id: ConceptId;
  /** Human-facing display name (usually equals `id`). */
  readonly label: string;
  readonly category: Category;
  /** One-paragraph plain-language explanation shown in the info panel. */
  readonly summary: string;
  /** Relative visual weight (drives node radius via cube-root scaling). */
  readonly weight: number;
  /** Canonical Kubernetes API group/version, or a component marker. */
  readonly apiVersion: string;
  /** Official kubernetes.io documentation URL for click-through. */
  readonly docsUrl: string;
}

/** A directed relationship between two concepts. */
export interface ConceptEdge {
  readonly source: ConceptId;
  readonly target: ConceptId;
  readonly kind: RelationKind;
}

/** The complete curated dataset. */
export interface KnowledgeGraph {
  readonly nodes: readonly ConceptNode[];
  readonly edges: readonly ConceptEdge[];
}

/** Human-readable label + palette color for each category. */
export interface CategoryMeta {
  readonly category: Category;
  readonly label: string;
  /** Hex color (e.g. `#4f9cff`) used for nodes and the legend swatch. */
  readonly color: string;
}
