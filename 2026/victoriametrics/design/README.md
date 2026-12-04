# VictoriaMetrics deck: look and feel

Status: the direction is decided (December 2026) and can still be iterated on. Explorations are on the [design canvas](https://claude.ai/artifact/PJvPuebquYA6ax97x8PZtk); it's private until shared. This folder is working material and is not published to Pages. The presentable deck is in [`../slides/`](../slides/).

## The look: "Iso Floor, clean ink"

- **Background:** plain dark plum, `#120A1F`. Never a full-slide pattern.
- **Figures:** live 3D in an isometric camera. Faces are light lavender and are lit in three flat bands (top `#C9B6FF` → sides darker). Every edge gets a near-black ink line (`#07030D`, about 1.5 px). There is no pixelation and no dithering.
- **Ground:** a floor of dots at integer grid positions. The dots fade gradually with distance from the scene centre and appear only on the ground plane. Fixed geometry uses whole-unit footprints, so the base corners sit on dots.
- **Accent:** orange `#FF9F45`. Use it only when it marks something meaningful (for example "time-series data", the route-template fix, or a radar ring). If it highlights nothing, do not use it. Samples are white cubes. Other figures stay on the purple gradient; no blue.
- **Type:** IBM Plex Mono throughout.
  - Kicker (title slide only): 12 px, uppercase, tracked 0.08 em, `#9C8FB8`. No kickers, page numbers or "drag to rotate" hints on other slides.
  - Title slide headline: 56/64.
  - Slide headings: 32/40, weight 600.
  - Body: 13–15 px.
  - Text colour `#EDE7FB`; dim text `#9C8FB8`.
- **Description boxes:** any sentence-length explanation goes in a plain box. The box has a 3 px `#C9B6FF` border, a `#120A1F` fill, and 14 × 18 px padding. Short labels next to a figure stay as bare text.
- **Layout:** 960 × 540 frame with 48 px margins. Positions and line heights snap to an 8 px grid. The 3D canvas fills the whole slide behind the text.
- **Interaction:** drag to rotate. The camera stops exactly where you let go: no inertia and no snapping back. The angle survives re-renders. Animations loop quietly, and rendering pauses while a slide is off screen.

## Renderer: `vmrender.js`

The renderer is one dependency-free script on top of three.js r150 (the UMD build `three.min.js`, served as a global).

```js
const h = VMRender.mount(canvas, {
  scene: 'series' | 'scrape' | 'memory' | 'graph' | 'title' | 'cardinality' | 'storage' | 'pipeline',
  style: 'clean',            // chosen look; 'fine' | 'halftone' | 'ps1' kept as alternates
  zoom: 6.2,                 // orthographic half-height in world units
  center: [0.74, 0.6],       // where the scene target lands in the frame (0..1)
  target: [0, 1.2, 0],
  thick: 1.5,                // ink line weight in CSS px
  onState: (s) => {}         // e.g. cardinality reports { count, phase }
});
h.set({ style: 'clean', thick: 2 });
h.dispose();
```

How it works:
1. The scene is rendered to a colour target with a depth texture.
2. The same scene is rendered again with `MeshNormalMaterial` to a normals target.
3. A full-screen post pass draws ink wherever depth or normals change, then quantizes the shading by style.
4. The dot floor is a `THREE.Points` layer. It's left out of the normals pass and writes no depth, so the dots never get outlines.

Scenes:
- **title:** samples fall onto a stack of parts. Every few batches the new parts flash orange and merge.
- **cardinality:** 400 instanced cubes build out by pods → services → clusters. One cube is 2,500 series, so the full block is 1,000,000.
- **storage:** on the left, the Prometheus head (rows of samples become chunks). On the right, the VictoriaMetrics stack: parts that merge.
- **pipeline:** pods → vmagent → VictoriaMetrics → a Grafana panel, with scrape, write and query packets.

`preview.html` mounts all three slide layouts. Serve the repository root and open `2026/victoriametrics/design/preview.html`; it loads three.js from jsDelivr.

## Alternates kept for reference

- **`fine`:** 1.5× pixels with a 10-level Bayer dither.
- **`halftone`:** shading drawn as screen-tone dots.
- **`ps1`:** 2× pixels, 15-bit colour, the PS1 4×4 dither and vertex snapping. This is the actual "32-bit era" look; the SNES is 16-bit.

The canvas also has the static SVG variants (Iso Line, Iso Lattice, Iso Floor) and the lattice rule for hand-drawn figures:
- 2:1 isometric projection with U = 16 px: `X = ox + (x − y)·16`, `Y = oy + (x + y)·8 − z·16`.
- Dots are a 32 × 16 tile, with dots at (0,0) and (16,8).
- The origin must satisfy: `ox/16 + oy/8` is even.
