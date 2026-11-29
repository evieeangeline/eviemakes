# Home Page Falling Tiles

## What it does

The home page text (brand, intro, social links) sits in the top left of the page with no card around it. The project tiles (images from `homeBlocks` in `src/config.ts`) fall from above the screen, land on the bottom edge of the viewport, and can be picked up and thrown around. Tiles pass over the text but never overlap each other.

Physics is [Rapier](https://rapier.rs/) (`@dimforge/rapier2d-compat`, WebAssembly), with [poly-decomp-es](https://www.npmjs.com/package/poly-decomp-es) to split concave shapes into convex pieces. It replaced matter-js, whose tiles sank into each other when stacked or moving fast. Rapier has continuous collision detection (`setCcdEnabled`) and steadier stacking. The compat build inlines its WebAssembly, so the home page script is ~1.3MB gzipped; the text is plain HTML and shows straight away, and only the tiles wait for it. The page code is in the `<script>` block of `src/pages/index.astro`; outline tracing is in `src/lib/outline.ts`.

---

## How it works

### Setup (`init`)

1. Wait for all tile images to decode so their aspect ratios are known.
2. **Size:** each tile wants `width` px (from config, default 220). If they won't all fit side by side with `GAP` px between them, every tile is scaled down by the same factor.
3. **Lanes:** the tiles are shuffled and each gets its own horizontal lane across the screen, with any spare width shared out randomly. Each tile starts at a random x inside its lane and a random height above the screen, so they arrive one after another and land next to each other rather than in a pile. If they do touch (e.g. one tips over), the physics makes them bump rather than overlap.
4. **Bodies:** each tile's body matches the **shape of its image**, not its rectangle (see below), with a small random starting angle and spin.
5. **Walls:** a static floor just below the viewport and walls just outside the left and right edges. There is no ceiling.

### Shapes from images

`traceImage` draws each image onto a small canvas (one cell per `CELL` = 3px of tile), marks cells whose alpha is over 40% as solid, and passes that mask to `outlineFromMask`:

1. Closes small gaps and removes hairline spurs (grow/shrink passes), so the outline never crosses itself.
2. Keeps only the largest solid region. Detached bits of an image are drawn but don't collide.
3. Traces the region's outer boundary (Moore-neighbour tracing) and simplifies it to ~15–20 points.

`shapeOf` splits the outline into convex pieces with `quickDecomp`, stored in px relative to the image centre. Each piece becomes a `convexHull` collider on the tile's one rigid body, whose origin is the image centre (Rapier works out the centre of mass itself). If tracing fails, the tile uses its whole rectangle. Physics runs in metres: `PX` screen px per metre.

Because shapes are real, images rest the way their outlines do. A photo taken at an angle (like the metro) rests on its sloping bottom edge, and the boat can end up standing on its stern.

### Rendering

The tiles are ordinary DOM elements (`.drop`, an `<a>` when the block has an `href`) inside a fixed, full-screen `.drops` layer. After every physics step, each element's `transform` is set to `translate(body position) rotate(body angle) scale(tile scale) translate(-w/2, -h/2)`, with `transform-origin: 0 0`. Elements are hidden until the first render so they don't flash at (0, 0).

### Long press to drag, short click to open

Tiles have `pointer-events: none`. The script listens on `window` and uses `world.intersectionsWithPoint` to test presses against the bodies' real shapes, so pressing a transparent corner of a tile reaches the text and buttons underneath. The topmost tile in DOM order wins.

- Holding a tile for `HOLD_MS` (300ms), or moving more than `MOVE_TOLERANCE` px while pressed, picks it up. Each physics step, a damped spring impulse (`DRAG_STIFFNESS`, `DRAG_DAMPING`) pulls the grabbed point towards the pointer, cancelling gravity, so the tile swings from where it was grabbed. Angular damping is raised while held so it doesn't spin wildly. Releasing drops it, and never opens the link.
- Releasing before either of those happens counts as a click: the script navigates to the tile's `href` (Cmd/Ctrl-click opens a new tab), saving the `answer` to `sessionStorage` first for `/wip` tiles.
- The pointer cursor (`over-drop` on `<html>`) and hover growth are applied by the script, since CSS `:hover` can't see the shapes.
- **Growing on hover/drag:** linked tiles grow to `HOVER_SCALE` when hovered and every tile to `DRAG_SCALE` while held, eased by a spring. Each time the scale moves by `RESHAPE_AT`, `buildColliders` swaps the tile's colliders for ones at the new scale (density lowered so mass stays the same), so a growing tile pushes the floor, walls and neighbours instead of overlapping them.
- `touch-action: pinch-zoom` on the page sends one-finger drags to the tiles instead of panning or pull-to-refresh. The long-press menu is blocked over tiles.
- Tiles are still real links for keyboard users: Tab focuses them and Enter opens them.

### Resize

The floor and right wall move to the new viewport edges. Any tile the new edges would cut off is moved back inside, and all bodies are woken so they fall to a lower floor if the window got taller. Tile sizes are not recalculated after the first load.

### Reduced motion

If `prefers-reduced-motion` is set, the fall is simulated before the first render, so tiles appear already resting on the floor. Dragging still works.

---

## Constants (in script)

| Name | Default | Meaning |
|---|---|---|
| `GAP` | 16 | px between lanes and from screen edges |
| `WALL` | 400 | thickness of the invisible floor and walls |
| `CELL` | 3 | px per cell when tracing outlines (smaller = more detailed, slower) |
| `HOLD_MS` | 300 | press length that picks a tile up |
| `MOVE_TOLERANCE` | 8 | px a press can move and still count as a click |
| `PX` | 50 | screen px per physics metre |
| `GRAVITY` | 20 | m/s² (about 1000 px/s²) |
| `HOVER_SCALE` / `DRAG_SCALE` | 1.06 / 1.1 | size when hovered / held |

Body feel (`restitution`, `friction`, damping, starting angle and spin) is set in `buildColliders` and where each tile's `RigidBodyDesc` is made inside `init`.

---

## Adding an image

1. Drop the file into `public/images/home/`. It needs a transparent background, since the physics shape is traced from the opaque pixels.
2. Add an entry to `homeBlocks` in `src/config.ts`:
   ```ts
   { image: '/images/home/filename.png', alt: 'description', href: 'https://project.eviemakes.com' }
   ```
   Optional: `width` (px, default 220), `answer` (for `/wip` tiles), `credit` (required for images we didn't make; see below).

## Image credits

Images that aren't ours need a `credit` in config. They are listed in small text in the top-right corner of the home page. None of the current images need one. The metroexit tile is metroexit's own icon (`design/icon-clean.png` in that repo) on a white rounded square.
