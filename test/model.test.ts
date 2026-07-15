import { describe, it, expect } from "bun:test";
import {
  KNOWLEDGE_GRAPH,
  validateGraph,
  toGraphData,
  buildIndex,
  relationsOf,
  CATEGORIES,
  categoryColor,
  categoryLabel,
} from "../src/model";

describe("KNOWLEDGE_GRAPH dataset", () => {
  it("is structurally valid (unique ids, resolvable edges, no self-loops)", () => {
    expect(validateGraph(KNOWLEDGE_GRAPH)).toEqual([]);
  });

  it("has a meaningful size", () => {
    expect(KNOWLEDGE_GRAPH.nodes.length).toBeGreaterThanOrEqual(25);
    expect(KNOWLEDGE_GRAPH.edges.length).toBeGreaterThanOrEqual(25);
  });

  it("gives every node a category with a defined palette color", () => {
    const known = new Set(CATEGORIES.map((c) => c.category));
    for (const node of KNOWLEDGE_GRAPH.nodes) {
      expect(known.has(node.category)).toBe(true);
      expect(categoryColor(node.category)).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it("gives every node an official kubernetes.io docs URL", () => {
    for (const node of KNOWLEDGE_GRAPH.nodes) {
      expect(node.docsUrl.startsWith("https://kubernetes.io/")).toBe(true);
    }
  });

  it("gives every node a non-empty summary and positive weight", () => {
    for (const node of KNOWLEDGE_GRAPH.nodes) {
      expect(node.summary.length).toBeGreaterThan(20);
      expect(node.weight).toBeGreaterThan(0);
    }
  });
});

describe("validateGraph", () => {
  it("flags duplicate ids, dangling edges, and self-loops", () => {
    const problems = validateGraph({
      nodes: [
        {
          id: "A",
          label: "A",
          category: "workload",
          summary: "x",
          weight: 1,
          apiVersion: "v1",
          docsUrl: "u",
        },
        {
          id: "A",
          label: "A",
          category: "workload",
          summary: "x",
          weight: 1,
          apiVersion: "v1",
          docsUrl: "u",
        },
      ],
      edges: [
        { source: "A", target: "ghost", kind: "manages" },
        { source: "A", target: "A", kind: "manages" },
      ],
    });
    expect(problems.some((p) => p.includes("duplicate node id"))).toBe(true);
    expect(problems.some((p) => p.includes("edge target not found"))).toBe(
      true,
    );
    expect(problems.some((p) => p.includes("self-loop"))).toBe(true);
  });
});

describe("toGraphData", () => {
  it("projects to graph3d GraphData preserving node order", () => {
    const data = toGraphData(KNOWLEDGE_GRAPH);
    expect(data.nodes.length).toBe(KNOWLEDGE_GRAPH.nodes.length);
    expect(data.links.length).toBe(KNOWLEDGE_GRAPH.edges.length);
    data.nodes.forEach((n, i) => {
      expect(n.id).toBe(KNOWLEDGE_GRAPH.nodes[i].id);
      expect(n.color).toBe(categoryColor(KNOWLEDGE_GRAPH.nodes[i].category));
      expect(n.val).toBe(KNOWLEDGE_GRAPH.nodes[i].weight);
    });
  });
});

describe("buildIndex", () => {
  it("maps ids to stable indices matching node order", () => {
    const { idByIndex, indexById, nodeById } = buildIndex(KNOWLEDGE_GRAPH);
    expect(idByIndex.length).toBe(KNOWLEDGE_GRAPH.nodes.length);
    idByIndex.forEach((id, i) => {
      expect(indexById.get(id)).toBe(i);
      expect(nodeById.get(id)!.id).toBe(id);
    });
  });
});

describe("relationsOf", () => {
  it("returns both incoming and outgoing relations for Pod", () => {
    const rels = relationsOf(KNOWLEDGE_GRAPH, "Pod");
    expect(rels.length).toBeGreaterThan(0);
    // Pod is scheduled/managed (incoming) and mounts config (outgoing).
    expect(rels.some((r) => !r.outgoing)).toBe(true);
    expect(rels.some((r) => r.outgoing)).toBe(true);
    // Deployment→ReplicaSet→Pod: ReplicaSet manages Pod, so Pod sees it incoming.
    expect(rels.some((r) => r.node.id === "ReplicaSet" && !r.outgoing)).toBe(
      true,
    );
  });

  it("resolves neighbor nodes to real dataset entries", () => {
    for (const node of KNOWLEDGE_GRAPH.nodes) {
      for (const rel of relationsOf(KNOWLEDGE_GRAPH, node.id)) {
        expect(rel.node.id).not.toBe(node.id);
        expect(typeof rel.node.summary).toBe("string");
      }
    }
  });
});

describe("categories", () => {
  it("has a label for every category", () => {
    for (const c of CATEGORIES) {
      expect(categoryLabel(c.category)).toBe(c.label);
    }
  });
});
