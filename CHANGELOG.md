# Changelog

All notable changes to Unisol are documented here.

## 0.1.0 — 2026-07-15

Initial release.

- Interactive 3D knowledge graph of 30 core Kubernetes concepts (control-plane and
  node components, workloads, service & networking, config & storage, RBAC) with 35
  curated relationships, derived from a real local `kind` cluster.
- 3D rendering via `@vectojs/graph3d` (instanced Three.js + d3-force layout) with
  `OrbitControls` orbit/zoom, node hover, click-to-select, and drag-to-pin.
- Canvas-native VectoJS 2D overlay (`@vectojs/core` + `@vectojs/ui`): concept info
  panel with official Kubernetes docs links, category legend, and hover tooltip.
- `?debug` attaches `@vectojs/devtools` and exposes `window.__app`.
- Deployed to Cloudflare Pages at unisol.vectojs.org.
