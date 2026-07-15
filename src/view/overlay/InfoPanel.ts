import { Entity, type IRenderer } from "@vectojs/core";
import { Card, Link, Stack, Text } from "@vectojs/ui";
import type { ConceptNode, KnowledgeGraph } from "../../model/index.ts";
import {
  categoryColor,
  categoryLabel,
  relationsOf,
} from "../../model/index.ts";

const PANEL_WIDTH = 340;
const PAD = 20;
const KIND_LABEL: Record<string, string> = {
  manages: "manages",
  "routes-to": "routes to",
  mounts: "mounts",
  schedules: "schedules",
  grants: "grants",
  watches: "watches",
  stores: "stores",
};

/**
 * The selected-concept detail panel: a rounded card pinned to the right edge
 * of the overlay showing a concept's name, category, summary, API version, its
 * relationships, and a real `<a>` link (projected by `@vectojs/ui`) through to
 * the official Kubernetes docs.
 *
 * Rebuilds its children on {@link show}; the host must call
 * `scene.detachA11y(child)` for interactive children before they are dropped,
 * which {@link clear} does through the provided callback.
 */
export class InfoPanel extends Entity {
  private readonly card: Card;
  private body: Stack | null = null;

  constructor(
    private readonly graph: KnowledgeGraph,
    panelHeight: number,
    private readonly onDetach: (entity: Entity) => void,
  ) {
    super();
    this.width = PANEL_WIDTH;
    this.height = panelHeight - 2 * PAD;
    this.card = new Card({
      width: PANEL_WIDTH,
      height: panelHeight - 2 * PAD,
      bg: "rgba(10, 16, 30, 0.86)",
      border: "#26324a",
      borderWidth: 1,
      radius: 16,
      label: "Concept details",
    });
    this.add(this.card);
    this.showEmpty();
  }

  /** Structural host; the card draws the background. */
  render(_r: IRenderer): void {}

  /** Non-interactive container: the card + children handle their own hits. */
  isPointInside(): boolean {
    return false;
  }

  /** Reposition against a viewport of the given size (right-aligned). */
  layoutFor(width: number, height: number): void {
    this.setPosition(width - PANEL_WIDTH - PAD, PAD);
    void height;
  }

  private clearBody(): void {
    if (this.body) {
      this.detachSubtree(this.body);
      this.card.remove(this.body);
      this.body = null;
    }
  }

  private detachSubtree(root: Entity): void {
    const walk = (e: Entity): void => {
      for (const child of e.children) walk(child);
      this.onDetach(e);
    };
    walk(root);
  }

  private mountBody(): Stack {
    const body = new Stack({ direction: "vertical", gap: 12 });
    body.setPosition(PAD, PAD);
    this.card.add(body);
    this.body = body;
    return body;
  }

  /** Empty / hint state shown before any node is selected. */
  showEmpty(): void {
    this.clearBody();
    const body = this.mountBody();
    body.add(
      new Text("Unisol", {
        font: "600 22px Outfit, sans-serif",
        color: "#f1f5f9",
      }),
    );
    body.add(
      new Text("An interactive 3D map of the Kubernetes resource model.", {
        font: "14px Inter, sans-serif",
        color: "#94a3b8",
        maxWidth: PANEL_WIDTH - 2 * PAD,
        lineHeight: 20,
      }),
    );
    body.add(
      new Text(
        "Click a node to inspect it. Drag to reposition. Scroll to zoom.",
        {
          font: "13px Inter, sans-serif",
          color: "#64748b",
          maxWidth: PANEL_WIDTH - 2 * PAD,
          lineHeight: 19,
        },
      ),
    );
    body.layout();
  }

  /** Populate the panel for a selected concept. */
  show(node: ConceptNode): void {
    this.clearBody();
    const body = this.mountBody();
    const innerWidth = PANEL_WIDTH - 2 * PAD;

    body.add(
      new Text(node.label, {
        font: "600 22px Outfit, sans-serif",
        color: "#f8fafc",
        maxWidth: innerWidth,
        lineHeight: 26,
      }),
    );

    body.add(
      new Text(`${categoryLabel(node.category)}  ·  ${node.apiVersion}`, {
        font: "12px Inter, sans-serif",
        color: categoryColor(node.category),
      }),
    );

    body.add(
      new Text(node.summary, {
        font: "14px Inter, sans-serif",
        color: "#cbd5e1",
        maxWidth: innerWidth,
        lineHeight: 20,
      }),
    );

    const relations = relationsOf(this.graph, node.id);
    if (relations.length > 0) {
      body.add(
        new Text("Relationships", {
          font: "600 13px Inter, sans-serif",
          color: "#e2e8f0",
        }),
      );
      for (const rel of relations.slice(0, 8)) {
        const arrow = rel.outgoing ? "→" : "←";
        const verb = KIND_LABEL[rel.edge.kind] ?? rel.edge.kind;
        body.add(
          new Text(`${arrow}  ${verb}  ${rel.node.label}`, {
            font: "13px Inter, sans-serif",
            color: "#9aa8bd",
            maxWidth: innerWidth,
            lineHeight: 18,
          }),
        );
      }
    }

    body.add(
      new Link("Open Kubernetes docs  ↗", {
        href: node.docsUrl,
        color: "#5eb3f8",
        font: "600 14px Inter, sans-serif",
      }),
    );

    body.layout();
  }
}
