import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { D3ForceLayout, Graph3D, GraphInteraction } from '@vectojs/graph3d';
import type { KnowledgeGraph } from '../model/index.ts';
import { toGraphData } from '../model/index.ts';

/**
 * Callbacks the {@link GraphScene} raises as the user interacts with the 3D
 * node cloud. Indices are positions in the `KnowledgeGraph.nodes` array (the
 * same order `toGraphData` preserves), so the host maps them back to concepts
 * through the model's `buildIndex`.
 */
export interface GraphSceneCallbacks {
  /** Hovered node changed (or cleared with `null`). */
  onHover?: (nodeIndex: number | null) => void;
  /** A click that was not a drag selected a node (or `null` on empty space). */
  onSelect?: (nodeIndex: number | null) => void;
}

/**
 * The WebGL half of Unisol: a force-directed 3D graph rendered with
 * `@vectojs/graph3d`, orbited with `OrbitControls`, and made interactive
 * (hover / select / drag-to-pin) through graph3d 0.2.0's `GraphInteraction`.
 *
 * It owns its own `<canvas>`, renderer, camera, controls, layout, and render
 * loop. The 2D UI (info panel, legend) lives in a separate VectoJS overlay
 * stacked above this canvas; the two communicate only through the callbacks
 * here and the imperative {@link focusNode}/{@link setSelected} methods.
 */
export class GraphScene {
  readonly canvas: HTMLCanvasElement;

  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly controls: OrbitControls;
  private readonly graph: Graph3D;
  private readonly layout: D3ForceLayout;
  private readonly interaction: GraphInteraction;

  private readonly scratch = new THREE.Vector3();
  private readonly projectScratch = new THREE.Vector3();

  private width: number;
  private height: number;

  private simulating = true;
  private raf = 0;
  private disposed = false;
  private selectionRing: THREE.Mesh | null = null;
  private selectedIndex: number | null = null;

  constructor(
    container: HTMLElement,
    graphData: KnowledgeGraph,
    callbacks: GraphSceneCallbacks = {},
  ) {
    const canvas = document.createElement('canvas');
    canvas.style.position = 'absolute';
    canvas.style.inset = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.cursor = 'grab';
    container.appendChild(canvas);
    this.canvas = canvas;

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    this.width = w;
    this.height = h;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);

    this.scene = new THREE.Scene();
    this.scene.add(new THREE.AmbientLight('#ffffff', 0.85));
    const keyLight = new THREE.DirectionalLight('#ffffff', 0.65);
    keyLight.position.set(60, 80, 120);
    this.scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight('#8ab4ff', 0.25);
    rimLight.position.set(-80, -40, -60);
    this.scene.add(rimLight);

    this.camera = new THREE.PerspectiveCamera(55, w / h, 0.1, 4000);
    this.camera.position.set(0, 0, 260);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.5;
    this.controls.minDistance = 40;
    this.controls.maxDistance = 1200;

    const data = toGraphData(graphData);

    this.graph = new Graph3D({
      nodeRadius: 3,
      nodeSegments: 16,
      linkColor: '#4a5568',
      linkOpacity: 0.28,
    });
    this.graph.setGraphData(data);
    this.scene.add(this.graph.group);

    this.layout = new D3ForceLayout({ chargeStrength: -85, linkDistance: 42 });
    this.layout.setGraph(data);

    // Stop auto-rotate as soon as the user grabs the camera, so it does not
    // fight manual orbiting — a small UX nicety over the website demo.
    this.controls.addEventListener('start', () => {
      this.controls.autoRotate = false;
    });

    this.interaction = new GraphInteraction({
      graph: this.graph,
      camera: this.camera,
      domElement: this.canvas,
      layout: this.layout,
      nodeCount: graphData.nodes.length,
      onHover: (index) => {
        this.canvas.style.cursor = index !== null ? 'pointer' : 'grab';
        callbacks.onHover?.(index);
      },
      onSelect: (index) => {
        this.setSelected(index);
        callbacks.onSelect?.(index);
      },
      onDragStart: () => {
        this.simulating = true;
      },
      onDrag: () => {
        // Positions are re-pinned by GraphInteraction; keep the sim warm so
        // the rest of the graph settles around the dragged node.
        this.simulating = true;
      },
      setControlsEnabled: (enabled) => {
        this.controls.enabled = enabled;
      },
    });

    this.animate = this.animate.bind(this);
    this.raf = requestAnimationFrame(this.animate);
  }

  /** Resize the renderer and camera to the host container. */
  resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  /**
   * Project a node's world position to overlay pixel coordinates (origin
   * top-left, matching the VectoJS overlay canvas). Returns `null` when the
   * node has no position yet or sits behind the camera, so the caller can hide
   * any attached UI.
   */
  projectToScreen(index: number): { x: number; y: number } | null {
    const pos = this.graph.getNodePosition(index, this.projectScratch);
    if (!pos) return null;
    pos.project(this.camera);
    // NDC z outside [-1, 1] means the point is behind the camera or clipped.
    if (pos.z > 1) return null;
    return {
      x: (pos.x * 0.5 + 0.5) * this.width,
      y: (-pos.y * 0.5 + 0.5) * this.height,
    };
  }

  /**
   * Highlight the selected node with a ring and stop auto-rotate so the
   * selection stays framed. Pass `null` to clear.
   */
  setSelected(index: number | null): void {
    this.selectedIndex = index;
    if (index !== null) this.controls.autoRotate = false;
    this.updateSelectionRing();
  }

  /** Smoothly point the camera's orbit target at a node. */
  focusNode(index: number): void {
    const pos = this.graph.getNodePosition(index, this.scratch);
    if (pos) this.controls.target.copy(pos);
  }

  private updateSelectionRing(): void {
    if (this.selectedIndex === null) {
      if (this.selectionRing) this.selectionRing.visible = false;
      return;
    }
    if (!this.selectionRing) {
      const geometry = new THREE.TorusGeometry(7, 0.6, 8, 40);
      const material = new THREE.MeshBasicMaterial({ color: '#ffffff' });
      this.selectionRing = new THREE.Mesh(geometry, material);
      this.scene.add(this.selectionRing);
    }
    this.selectionRing.visible = true;
  }

  private animate(): void {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.animate);

    if (this.simulating) {
      this.simulating = this.layout.step(2);
      this.graph.applyPositions(this.layout.positions);
    }

    if (this.selectionRing?.visible && this.selectedIndex !== null) {
      const pos = this.graph.getNodePosition(this.selectedIndex, this.scratch);
      if (pos) {
        this.selectionRing.position.copy(pos);
        this.selectionRing.quaternion.copy(this.camera.quaternion);
      }
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.interaction.dispose();
    this.controls.dispose();
    this.layout.dispose();
    this.graph.dispose();
    if (this.selectionRing) {
      this.selectionRing.geometry.dispose();
      (this.selectionRing.material as THREE.Material).dispose();
    }
    this.renderer.dispose();
    this.canvas.remove();
  }
}
