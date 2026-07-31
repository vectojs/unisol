import { KNOWLEDGE_GRAPH, buildIndex } from './model/index.ts';
import { GraphScene } from './view/GraphScene.ts';
import { Overlay } from './view/overlay/Overlay.ts';

/**
 * Unisol entry point: wires the WebGL {@link GraphScene} (3D node cloud, orbit,
 * drag-to-pin) to the VectoJS {@link Overlay} (2D info panel + legend). Selection
 * in the graph populates the panel; the panel's docs link is a real projected
 * `<a>`. Append `?debug` to the URL to attach the VectoJS devtools inspector.
 */
async function main(): Promise<void> {
  const container = document.getElementById('app');
  if (!container) throw new Error('missing #app container');

  const graph = KNOWLEDGE_GRAPH;
  const index = buildIndex(graph);

  const nodeAt = (nodeIndex: number) => {
    const id = index.idByIndex[nodeIndex];
    return id ? (index.nodeById.get(id) ?? null) : null;
  };

  const overlay = new Overlay(container, graph);
  const graphScene = new GraphScene(container, graph, {
    onHover: (nodeIndex) => {
      if (nodeIndex === null) {
        overlay.hideTooltip();
        return;
      }
      const node = nodeAt(nodeIndex);
      const at = graphScene.projectToScreen(nodeIndex);
      if (node && at) overlay.showTooltip(node, at.x, at.y);
      else overlay.hideTooltip();
    },
    onSelect: (nodeIndex) => {
      if (nodeIndex === null) {
        overlay.showConcept(null);
        return;
      }
      const node = nodeAt(nodeIndex);
      overlay.showConcept(node);
      if (node) graphScene.focusNode(nodeIndex);
    },
  });

  const resize = (): void => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    graphScene.resize(w, h);
    overlay.resize(w, h);
  };
  window.addEventListener('resize', () => requestAnimationFrame(resize));

  // Forge convention: `?debug` attaches the devtools inspector and exposes the
  // app internals on window.__app for headless inspection / the audit gate.
  const debug = new URLSearchParams(location.search).has('debug');
  if (debug) {
    const { attachDevtools } = await import('@vectojs/devtools');
    const { auditScene } = await import('@vectojs/devtools/headless');
    attachDevtools(overlay.scene);
    (window as unknown as { __app: unknown }).__app = {
      scene: overlay.scene,
      model: graph,
      overlay,
      graphScene,
      selectByIndex: (nodeIndex: number) => {
        const node = nodeAt(nodeIndex);
        overlay.showConcept(node);
        if (node) graphScene.focusNode(nodeIndex);
      },
      audit: () => auditScene(overlay.scene),
      // Overlay content is out-of-flow, so the default audit skips it. This
      // variant includes the panel/legend/tooltip to catch UI overlap.
      auditOverlay: () => auditScene(overlay.scene, { includeOverlay: true }),
    };
  }
}

void main();
