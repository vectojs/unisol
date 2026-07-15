import type { GraphData, GraphNode, GraphLink } from "@vectojs/graph3d";
import type {
  KnowledgeGraph,
  ConceptId,
  ConceptNode,
  ConceptEdge,
} from "./types";
import { categoryColor } from "./categories";

/**
 * Pure model-layer helpers over a {@link KnowledgeGraph}. No Three.js, no
 * canvas — everything here is unit-testable with `bun test`.
 */

/**
 * Validate structural integrity: unique node ids and every edge endpoint
 * resolving to a real node. Returns a list of human-readable problems (empty =
 * valid). Run in tests and in the `?debug` smoke path so a malformed dataset
 * fails loudly instead of rendering a broken graph.
 */
export function validateGraph(graph: KnowledgeGraph): string[] {
  const problems: string[] = [];
  const seen = new Set<ConceptId>();
  for (const node of graph.nodes) {
    if (seen.has(node.id)) problems.push(`duplicate node id: ${node.id}`);
    seen.add(node.id);
  }
  for (const edge of graph.edges) {
    if (!seen.has(edge.source))
      problems.push(`edge source not found: ${edge.source}`);
    if (!seen.has(edge.target))
      problems.push(`edge target not found: ${edge.target}`);
    if (edge.source === edge.target)
      problems.push(`self-loop edge on: ${edge.source}`);
  }
  return problems;
}

/**
 * Project the curated graph into `@vectojs/graph3d`'s render-facing
 * {@link GraphData}. Node order is preserved so a node's array index is stable
 * and can be used as the `GraphInteraction` instance index.
 */
export function toGraphData(graph: KnowledgeGraph): GraphData {
  const nodes: GraphNode[] = graph.nodes.map((n) => ({
    id: n.id,
    val: n.weight,
    color: categoryColor(n.category),
  }));
  const links: GraphLink[] = graph.edges.map((e) => ({
    source: e.source,
    target: e.target,
  }));
  return { nodes, links };
}

/**
 * The array index of each node id, matching {@link toGraphData}'s ordering.
 * `GraphInteraction` reports selection/hover by instance index; this maps that
 * back to a `ConceptId`.
 */
export function buildIndex(graph: KnowledgeGraph): {
  idByIndex: ConceptId[];
  indexById: Map<ConceptId, number>;
  nodeById: Map<ConceptId, ConceptNode>;
} {
  const idByIndex: ConceptId[] = [];
  const indexById = new Map<ConceptId, number>();
  const nodeById = new Map<ConceptId, ConceptNode>();
  graph.nodes.forEach((n, i) => {
    idByIndex.push(n.id);
    indexById.set(n.id, i);
    nodeById.set(n.id, n);
  });
  return { idByIndex, indexById, nodeById };
}

/** A relationship as shown in the info panel: the other concept + how it relates. */
export interface Relation {
  readonly node: ConceptNode;
  readonly edge: ConceptEdge;
  /** True when the selected concept is the edge `source` (outgoing relation). */
  readonly outgoing: boolean;
}

/**
 * All relations touching `id`, resolved to the neighboring {@link ConceptNode}.
 * Used to populate the "Relationships" list in the info panel.
 */
export function relationsOf(graph: KnowledgeGraph, id: ConceptId): Relation[] {
  const nodeById = new Map(graph.nodes.map((n) => [n.id, n]));
  const relations: Relation[] = [];
  for (const edge of graph.edges) {
    if (edge.source === id) {
      const node = nodeById.get(edge.target);
      if (node) relations.push({ node, edge, outgoing: true });
    } else if (edge.target === id) {
      const node = nodeById.get(edge.source);
      if (node) relations.push({ node, edge, outgoing: false });
    }
  }
  return relations;
}
