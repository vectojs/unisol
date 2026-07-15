import { Entity, Scene, type IRenderer } from "@vectojs/core";
import { Card, Stack, Text } from "@vectojs/ui";
import type { ConceptNode, KnowledgeGraph } from "../../model/index.ts";
import { CATEGORIES } from "../../model/index.ts";
import { InfoPanel } from "./InfoPanel.ts";
import { Tooltip } from "./Tooltip.ts";

/**
 * The 2D UI half of Unisol, rendered by a VectoJS {@link Scene} on a
 * transparent canvas stacked above the WebGL graph. The canvas itself is
 * `pointer-events: none` so orbit/drag/pick reach the Three.js canvas below;
 * only the transparent shadow-DOM nodes VectoJS projects for interactive
 * components (the docs `<a>`) capture pointer events, giving native,
 * accessible click-through without stealing camera gestures.
 */
export class Overlay {
  readonly scene: Scene;
  readonly canvas: HTMLCanvasElement;

  private readonly panel: InfoPanel;
  private readonly legend: Legend;
  private readonly tooltip: Tooltip;

  constructor(container: HTMLElement, graph: KnowledgeGraph) {
    const canvas = document.createElement("canvas");
    canvas.style.position = "absolute";
    canvas.style.inset = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.style.pointerEvents = "none";
    container.appendChild(canvas);
    this.canvas = canvas;

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;

    this.scene = new Scene(canvas, { maxFPS: 60, disableWindowResize: true });
    this.scene.renderMode = "onDemand";
    this.scene.resize(w, h);

    this.panel = new InfoPanel(graph, h, (e) => this.scene.detachA11y(e));
    this.legend = new Legend();
    this.tooltip = new Tooltip();

    this.scene.add(this.legend);
    this.scene.add(this.panel);
    this.scene.add(this.tooltip);
    this.layout(w, h);

    this.scene.start();
  }

  /** Reposition overlay pieces for a viewport of the given size. */
  layout(width: number, height: number): void {
    this.panel.layoutFor(width, height);
    this.legend.setPosition(20, height - this.legend.contentHeight - 20);
    this.scene.markDirty();
  }

  resize(width: number, height: number): void {
    this.scene.resize(width, height);
    this.layout(width, height);
  }

  /** Show a concept's details (or the empty hint when `null`). */
  showConcept(node: ConceptNode | null): void {
    if (node) this.panel.show(node);
    else this.panel.showEmpty();
    this.scene.markDirty();
  }

  /** Show a hover label for `node` anchored at overlay pixel `(x, y)`. */
  showTooltip(node: ConceptNode, x: number, y: number): void {
    this.tooltip.show(node.label, x, y);
    this.scene.markDirty();
  }

  /** Hide the hover label. */
  hideTooltip(): void {
    this.tooltip.hide();
    this.scene.markDirty();
  }

  dispose(): void {
    this.scene.destroy();
    this.canvas.remove();
  }
}

// Row pitch: a row's Text (default ~20px line height) plus the Stack gap (8).
const LEGEND_ROW_H = 28;

/** A small color-key of the six concept categories, pinned bottom-left. */
class Legend extends Card {
  readonly contentHeight: number;

  constructor() {
    // rows = the "Categories" header + one row per category.
    const rows = CATEGORIES.length + 1;
    const height = rows * LEGEND_ROW_H + 28;
    super({
      width: 210,
      height,
      bg: "rgba(10, 16, 30, 0.82)",
      border: "#26324a",
      borderWidth: 1,
      radius: 12,
      label: "Category legend",
    });
    this.contentHeight = height;

    const stack = new Stack({ direction: "vertical", gap: 8 });
    stack.setPosition(16, 14);
    stack.add(
      new Text("Categories", {
        font: "600 13px Inter, sans-serif",
        color: "#e2e8f0",
      }),
    );
    for (const meta of CATEGORIES) {
      const row = new Stack({
        direction: "horizontal",
        gap: 8,
        align: "center",
      });
      row.add(new Swatch(meta.color));
      row.add(
        new Text(meta.label, {
          font: "12px Inter, sans-serif",
          color: "#b6c2d4",
        }),
      );
      stack.add(row);
    }
    this.add(stack);
  }
}

/** A tiny filled square used as a legend color key. */
class Swatch extends Entity {
  constructor(private readonly color: string) {
    super();
    this.width = 12;
    this.height = 12;
  }

  isPointInside(): boolean {
    return false;
  }

  render(r: IRenderer): void {
    r.beginPath();
    r.roundRect(0, 2, 12, 12, 3);
    r.fill(this.color);
  }
}
