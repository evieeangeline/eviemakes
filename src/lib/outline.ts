// Traces the outline of the opaque part of an image, so physics bodies can
// match the shape of the picture instead of its rectangle.
//
// Pure functions over a grid of 0/1 cells, so they can be tested in Node.

export type Point = { x: number; y: number };

// Moore neighbourhood, clockwise on screen (y points down), starting west
const DIRS = [
  [-1, 0], [-1, -1], [0, -1], [1, -1],
  [1, 0], [1, 1], [0, 1], [-1, 1],
] as const;

/** Grows (radius > 0) or shrinks (radius < 0) the filled area by |radius| cells. */
export function morph(mask: Uint8Array, w: number, h: number, radius: number): Uint8Array {
  const r = Math.abs(radius);
  const grow = radius > 0;
  const out = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // grow: filled if any neighbour is filled. shrink: filled only if every neighbour is.
      let hit = !grow;
      for (let dy = -r; dy <= r && hit !== grow; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const nx = x + dx, ny = y + dy;
          const v = nx >= 0 && ny >= 0 && nx < w && ny < h ? mask[ny * w + nx] : 0;
          if (grow ? v : !v) { hit = grow; break; }
        }
      }
      out[y * w + x] = hit ? 1 : 0;
    }
  }
  return out;
}

/** Keeps only the largest 8-connected filled region. */
export function largestRegion(mask: Uint8Array, w: number, h: number): Uint8Array {
  const label = new Int32Array(w * h);
  let best = 0, bestSize = 0, next = 0;
  const stack: number[] = [];
  for (let i = 0; i < w * h; i++) {
    if (!mask[i] || label[i]) continue;
    next++;
    let size = 0;
    label[i] = next;
    stack.push(i);
    while (stack.length) {
      const c = stack.pop()!;
      size++;
      const cx = c % w, cy = (c / w) | 0;
      for (const [dx, dy] of DIRS) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const n = ny * w + nx;
        if (mask[n] && !label[n]) { label[n] = next; stack.push(n); }
      }
    }
    if (size > bestSize) { bestSize = size; best = next; }
  }
  const out = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) out[i] = label[i] === best && best ? 1 : 0;
  return out;
}

/** Outer boundary cells of a single filled region, in clockwise order (Moore-neighbour tracing). */
export function traceBoundary(mask: Uint8Array, w: number, h: number): Point[] {
  const filled = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && mask[y * w + x] === 1;

  let start = -1;
  for (let i = 0; i < w * h; i++) if (mask[i]) { start = i; break; }
  if (start < 0) return [];

  const sx = start % w, sy = (start / w) | 0;
  const out: Point[] = [{ x: sx, y: sy }];
  let x = sx, y = sy;
  let search = 0; // the cell to the west of the first cell is empty (scan order)

  for (let guard = 0; guard < w * h * 4; guard++) {
    let moved = false;
    for (let i = 0; i < 8; i++) {
      const d = (search + i) % 8;
      const nx = x + DIRS[d][0], ny = y + DIRS[d][1];
      if (!filled(nx, ny)) continue;
      // Resume the next search just past the cell we came from
      search = (d + 5) % 8;
      x = nx; y = ny;
      moved = true;
      break;
    }
    if (!moved) break; // single isolated cell
    if (x === sx && y === sy) break;
    out.push({ x, y });
  }
  return out;
}

function distToSegment(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x, dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  const t = len2 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2)) : 0;
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

function rdp(points: Point[], epsilon: number): Point[] {
  if (points.length < 3) return points;
  let maxD = 0, idx = 0;
  const a = points[0], b = points[points.length - 1];
  for (let i = 1; i < points.length - 1; i++) {
    const d = distToSegment(points[i], a, b);
    if (d > maxD) { maxD = d; idx = i; }
  }
  if (maxD <= epsilon) return [a, b];
  const left = rdp(points.slice(0, idx + 1), epsilon);
  const right = rdp(points.slice(idx), epsilon);
  return [...left.slice(0, -1), ...right];
}

/** Ramer–Douglas–Peucker simplification of a closed polygon. */
export function simplify(points: Point[], epsilon: number): Point[] {
  if (points.length < 4) return points;
  // Split at the point farthest from the first so both halves are open paths
  let far = 0, farD = -1;
  for (let i = 1; i < points.length; i++) {
    const d = Math.hypot(points[i].x - points[0].x, points[i].y - points[0].y);
    if (d > farD) { farD = d; far = i; }
  }
  const first = rdp(points.slice(0, far + 1), epsilon);
  const second = rdp([...points.slice(far), points[0]], epsilon);
  return [...first.slice(0, -1), ...second.slice(0, -1)];
}

/**
 * Outline polygon of the main opaque shape in `mask`, in cell units, smoothed
 * so it has no hairline spurs (which make polygons self-intersect).
 */
export function outlineFromMask(mask: Uint8Array, w: number, h: number, epsilon: number): Point[] {
  // Close small gaps (grow then shrink), then knock off thin spurs (shrink then grow)
  let m = morph(morph(mask, w, h, 1), w, h, -1);
  m = morph(morph(m, w, h, -1), w, h, 1);
  m = largestRegion(m, w, h);
  // Cell indices → cell centres
  return simplify(traceBoundary(m, w, h), epsilon).map(p => ({ x: p.x + 0.5, y: p.y + 0.5 }));
}
