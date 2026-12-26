// Local coordinates are feet south along the west elevation (u) and out
// toward the Science Center (d). Placement and sources in walk/MEMORIAL-HALL.md.
import { Color } from "three";
import { cutGround } from "../cut-ground.mjs";

export const ridgeAngle = Math.atan2(2.85, 16.98);
export const tower = [-777.64, 0.35, 756.05];
const c = Math.cos(ridgeAngle),
  s = Math.sin(ridgeAngle);
export function westPoint(u, d) {
  return [tower[0] - (200 + d) * c - u * s, -tower[2] + (200 + d) * s - u * c];
}
export function westLocal(east, north) {
  const x = east - tower[0],
    z = -north - tower[2];
  return [z * c - x * s, -x * c - z * s - 200];
}

// Retaining wall 1204, in the same frame as the two mapped flights.
const wallLine = [
  [-44, 19.8],
  [-35.3, 17.1],
  [-26.4, 15.6],
  [-17.5, 15.4],
  [-3.5, 16.9],
  [3.8, 16.9],
  [13.6, 15.9],
  [20.8, 14.4],
  [25.7, 12.8],
  [28, 12.6],
  [37.3, 12.2],
  [46, 12.9],
];
function width(u) {
  const i = Math.max(
    1,
    wallLine.findIndex(([x]) => x >= u),
  );
  const [a, w] = wallLine[i - 1],
    [b, v] = wallLine[i];
  return w + ((v - w) * (u - a)) / (b - a);
}
// The opposite elevation is 308 ft from the west wall. Facing the
// theatre, positive u runs north and positive d runs toward Quincy Street.
export function eastPoint(u, d) {
  return westPoint(-u, -308 - d);
}
function eastLocal(e, n) {
  const [u, d] = westLocal(e, n);
  return [-u, -308 - d];
}
// Wall 2112 traces the edge of the north landing, including the open
// stair front. The illustrated steps replace that entire generic run.
export const hallRetainingWall = (id, kind) =>
  kind === "RETWALL" && [1204, 2112, 3892, 3893].includes(id);

export const transeptSteps = {
  north: { width: 42, front: 71, height: 2.7, rise: 0.49 },
  south: { width: 36, front: 68, height: 2.1, rise: 0.61 },
};
const eastDepth = 6.6;
export const stairPatch = {
  replaceLamp: () => false,
  build(group, batches) {
    // Excavate all layers including the continuous base plane. Restore the narrow
    // strip of lawn outside the curve before the ordinary terrain drape.
    for (const b of Object.values(batches)) {
      cutGround(b, westLocal, -44, 46, -0.2, 21);
      cutGround(b, eastLocal, -3.75, 3.75, 0, 14);
    }
    // Join the city footpath to the Cambridge Street landing (deck 2417).
    const paving = (x, z) => [...westPoint(z, -200 - x), 0.38];
    const white = new Color(0xffffff);
    batches.walk.quad(paving(-18, 66), paving(-18, 72.2), paving(18, 72.2), paving(18, 66), white);
    for (let i = 1; i < wallLine.length; i++) {
      const [a, w] = wallLine[i - 1],
        [b, v] = wallLine[i];
      const pt = (u, d) => [...westPoint(u, d), 0.31];
      batches.grass.quad(pt(a, w), pt(a, 21), pt(b, 21), pt(b, v), white);
    }
  },
};

const depth = 11,
  run = 12,
  landing = 5;
function drop(distance) {
  const flight = (t) => Math.min(1, Math.max(0, t / run));
  return (depth / 2) * (flight(distance) + flight(distance - run - landing));
}
// Only the illustrated west portico is open. Constrain free walking to
// the clear strip inside the jambs. Check both ends of each movement so
// a long wheel step cannot cut a corner or enter from the stairwell.
export function porticoStep(from, step) {
  const [u, d] = westLocal(...from);
  if (Math.abs(u) > 75 || d < -40 || d > 18) return null;
  const [v, e] = westLocal(from[0] + step[0], from[1] + step[1]);
  const inside = Math.abs(u) <= 50 && Math.abs(d + 10) <= 4;
  if (inside) {
    return westPoint(v, Math.min(-6.1, Math.max(-13.9, e)));
  }
  const end = Math.sign(u) * 50;
  if (Math.abs(u) <= 50 || Math.sign(u) * (v - end) > 0 || Math.abs(e + 10) > 3.9) return null;
  const intersection = d + ((e - d) * (end - u)) / (v - u);
  return Math.abs(intersection + 10) <= 3.9 ? westPoint(v, e) : null;
}

export function stairHeight(east, north) {
  const [u, d] = westLocal(east, north);
  const steps = u > 0 ? transeptSteps.south : transeptSteps.north;
  const run = steps.front - Math.abs(u);
  if (Math.abs(d + 200) < steps.width / 2 && Math.abs(u) >= 56 && run >= 0)
    return steps.height - steps.rise * Math.max(0, 4 - run / 1.3);
  if (Math.abs(d + 10) < 6.6 && Math.abs(u) < 51.4) return 1.69 - Math.max(0, Math.abs(u) - 47.8) * 0.67;
  if (d <= -308 && d >= -322 && Math.abs(u) < 3.8) return -eastDepth * Math.min(1, (322 + d) / 10);
  if (u < -44 || u > 46 || d < 0 || d >= width(u)) return null;
  return -drop(Math.min(u + 44, 46 - u));
}
// Cross the lip of the stairs only at a street-level end.
export function crossesWall(from, to) {
  const [a, d] = westLocal(...from),
    [b, e] = westLocal(...to);
  if (Math.min(d, e) < -308 && Math.max(d, e) > -322) {
    for (const side of [-3.8, 3.8]) {
      if ((a - side) * (b - side) > 0 || a === b) continue;
      const depth = d + ((e - d) * (side - a)) / (b - a);
      if (depth <= -308 && depth >= -322) return true;
    }
    return false;
  }
  if (Math.max(d, e) < 11 || Math.min(d, e) > 21) return false;
  // A wheel event can cover 24 ft and cross more than one segment.
  for (let i = 1; i < wallLine.length; i++) {
    const [p, w] = wallLine[i - 1],
      [q, v] = wallLine[i];
    const lo = Math.max(p, Math.min(a, b)),
      hi = Math.min(q, Math.max(a, b));
    if (lo > hi) continue;
    if (a === b) return (d - width(a)) * (e - width(a)) <= 0;
    const side = (u) => d + ((e - d) * (u - a)) / (b - a) - (w + ((v - w) * (u - p)) / (q - p));
    if (side(lo) * side(hi) <= 0) return true;
  }
  return false;
}
function view([x, y], yaw, tilt, focus) {
  return { x, y, yaw: ridgeAngle + yaw, tilt, focus };
}
export const hallViews = {
  "memorial-north": view(westPoint(-88, -186), 2.64, 0.035, westPoint(-57, -200)),
  "memorial-south": view(westPoint(89, -213), -0.45, 0.045, westPoint(57, -200)),
  portico: view(westPoint(71, -10), 0, 0.26, westPoint(43, -10)),
  arcade: view(westPoint(71, 39), 0.48, 0.06, westPoint(0, 0)),
  loker: view(westPoint(50, 9.7), 0, -0.22, westPoint(0, 6)),
  sanders: view(eastPoint(2, 53), -Math.PI / 2 - 0.035, 0.29, eastPoint(0, 0)),
};

export function drawEastSteps({ box, panel, bar, wall, surface }) {
  // City stair 8173 between retaining walls 3892 and 3893. The depth,
  // tread count and finish of this basement entry are estimates.
  const stone = 0x918a82,
    cap = 0xc3b9ac,
    metal = 0x2d2929;
  box(0, -eastDepth - 0.3, 0.91, 8.1, eastDepth + 1.6, 1.86, stone);
  panel(0, -eastDepth, 1.87, 5.75, 7.5, metal);
  for (const sign of [-1, 1]) {
    panel(sign * 1.31, -eastDepth + 0.16, 1.91, 2.48, 6.98, 0x47484a);
    box(sign * 0.21, -3.45, 1.98, 0.12, 0.63, 0.17, cap);
    box(sign * 3.8, -eastDepth - 0.23, 7, 0.9, eastDepth + 0.88, 14, stone);
    box(sign * 3.8, 0.65, 7, 1, 0.22, 14.05, cap);
    // Fixed pickets on both edges and sloped handrails inside the well.
    wall(sign * 3.8, 7, Math.PI / 2, () => {
      for (const y of [1.03, 3.55]) box(0, y, 0, 13.9, 0.12, 0.14, metal);
      for (let i = 0; i <= 24; i++) {
        const post = i % 8 === 0,
          x = (i - 12) * 0.57;
        box(x, 0.86, 0, post ? 0.14 : 0.065, 2.7, post ? 0.14 : 0.065, metal);
      }
      for (const offset of [-0.07, 0.07]) bar(-6.95, 2.59, 3, -4, -sign * 0.83 + offset, 0.175, metal);
      const d = -sign * 0.83;
      surface("trim", metal, [
        [-6.95, 2.61, d - 0.07],
        [3, -3.98, d - 0.07],
        [3, -3.98, d + 0.07],
        [-6.95, 2.61, d + 0.07],
      ]);
      for (const t of [0, 3, 6, 9.95]) box(t - 6.95, 2.5 - t * 0.66, -sign * 0.6, 0.13, 0.18, 0.55, metal);
    });
    const x = sign * 9.8;
    panel(x, 0.05, 0.08, 12.9, 0.69, 0x372f33);
    for (const y of [2.45, 2.8]) panel(x, y, 0.08, 12.9, 0.18, 0x412d2e);
  }
  box(0, -eastDepth - 0.25, 2, 7.4, 0.25, 4.1, stone);
  for (let i = 0; i < 11; i++) {
    const top = -eastDepth * (1 - i / 11),
      z = 4 + ((i + 0.5) * 10) / 11;
    box(0, top - 0.69, z, 7.25, 0.69, 10 / 11 + 0.01, stone);
    box(0, top - 0.11, z - 0.4, 7.25, 0.12, 0.12, cap);
  }
  box(0, 0.02, 0.9, 6, 2.32, 2.02, metal);
  for (let i = -2; i <= 2; i++) panel(i * 1.03, 0.07, 1.94, 0.94, 2.08, 0x4b5559);
  box(0, 2.3, 0.96, 6.55, 1.14, 2.1, cap);
  box(0, 2.49, 2.09, 0.77, 0.77, 0.55, metal);
}

export function drawSteps({ surface, box, panel }) {
  const granite = 0xb9aea0,
    edge = 0xe1d3b9,
    metal = 0x282527;
  function slab(a, b, h, color) {
    surface("trim", color, [
      [a, h, 0],
      [a, h, width(a)],
      [b, h, width(b)],
      [b, h, 0],
    ]);
  }
  for (let i = 1; i < wallLine.length; i++) {
    const [a, w] = wallLine[i - 1],
      [b, v] = wallLine[i];
    function strip(y, Y, d, D, color, key = "trim") {
      surface(key, color, [
        [a, y, w + d],
        [b, y, v + d],
        [b, Y, v + D],
        [a, Y, w + D],
      ]);
    }
    strip(-depth, 2.65, -0.52, -0.52, 0xffffff, "brick");
    strip(-1, 2.65, 0.52, 0.52, 0xffffff, "brick");
    for (const k of [-0.68, 0.68]) strip(2.65, 3, k, k, edge);
    strip(3, 3, -0.68, 0.68, edge);
    if (i === 1 || i === wallLine.length - 1) {
      const [u, d] = i === 1 ? [a, w] : [b, v];
      box(u, -0.85, d, 0.16, 3.51, 1.04, 0xffffff, "brick");
      box(u, 2.65, d, 0.18, 0.35, 1.36, edge);
    }
    slab(a, b, -depth - 0.04, granite);
    // Individual recessed lights on the inner face of the brick wall.
    const u = (a + b) / 2,
      y = 1.4 - drop(Math.min(u + 44, 46 - u)),
      d = width(u) - 0.54;
    box(u, y, d, 0.91, 0.83, 0.32, 0xbca686);
    box(u, y + 0.09, d - 0.17, 0.72, 0.59, 0.05, 0x312b28);
    box(u, y + 0.47, d - 0.21, 0.65, 0.11, 0.06, edge);
  }
  // Two flights and an intermediate landing on each approach. Keep the
  // tread edges straight while the outer handrail follows the brick curve.
  for (const start of [-44, 46]) {
    const dir = start < 0 ? 1 : -1,
      at = (t) => start + dir * t;
    for (const offset of [0, run + landing]) {
      for (let k = 0; k < 10; k++) {
        const t = offset + (k * run) / 10,
          a = at(t),
          b = at(t + run / 10);
        const top = -drop(t),
          bottom = -drop(t + run / 10);
        // Extend a threshold down to the draped paving at either end.
        const lip = t === 0 ? -0.55 : top;
        const base = t === 0 ? -1.3 : bottom;
        surface("trim", 0x95897f, [
          [a, base, 0],
          [a, lip, 0],
          [a, lip, width(a)],
          [a, base, width(a)],
        ]);
        slab(a, b, bottom, granite);
        slab(a, at(t + 0.13), bottom + 0.014, edge);
      }
    }
    slab(at(run), at(run + landing), -depth / 2, granite);
    for (const f of [0, 0.5, 1]) {
      const rail = (u) => 0.7 + f * (width(u) - 1.7);
      const marks = [0, 6, 12, 17, 23, 29, 30.5];
      for (const [j, t] of marks.entries()) {
        const u = at(t),
          y = -drop(t) + 2.8,
          d = rail(u);
        if (f === 0.5) box(u, y - 3.4, d, 0.12, 3.4, 0.12, metal);
        else {
          box(u, y - 0.31, (d + (f === 0 ? 0 : width(u) - 0.52)) / 2, 0.11, 0.12, 0.86, metal);
          box(u, y - 0.29, d, 0.11, 0.3, 0.11, metal);
        }
        if (!j) continue;
        const last = marks[j - 1],
          a = at(last),
          h = -drop(last) + 2.8,
          w = rail(a);
        for (const sign of [-1, 1]) {
          const r = sign * 0.07;
          surface("trim", metal, [
            [a, h + r, w - 0.07],
            [a, h + r, w + 0.07],
            [u, y + r, d + 0.07],
            [u, y + r, d - 0.07],
          ]);
          surface("trim", metal, [
            [a, h - 0.07, w + r],
            [a, h + 0.07, w + r],
            [u, y + 0.07, d + r],
            [u, y - 0.07, d + r],
          ]);
        }
      }
    }
  }
  // Granite basement and the doors below the arcade.
  box(1, -depth - 0.25, -0.24, 90, depth + 1.15, 1.05, 0x99918c);
  for (const u of [-1, 5, 11]) {
    panel(u, -depth, 0.31, 5.64, 7.85, 0x241f23);
    for (const sign of [-1, 1]) {
      panel(u + sign * 1.29, -depth + 0.24, 0.35, 2.34, 7.29, 0x354047);
      box(u + sign * 0.32, -depth + 2.45, 0.44, 0.09, 1.64, 0.14, edge);
    }
  }
  box(5, -3.15, 0.14, 19, 1.08, 0.92, granite);
  // The bottom quarter of the shared inscription atlas carries a short label.
  surface(
    "inscription",
    0xffffff,
    [
      [-4.35, -3.12, 0.62],
      [14.35, -3.12, 0.62],
      [14.35, -2.1, 0.62],
      [-4.35, -2.1, 0.62],
    ],
    [0, 0, 1, 0, 1, 0.25, 0, 0.25],
  );
  for (const u of [-39, -33, -27, -21, -15, -9, 17, 23, 29, 35, 41])
    panel(u, -depth, 0.29, 0.029, 9.2, 0x63554b);
  for (let i = -14; i <= 16; i += 5) slab(i, i + 0.042, -depth - 0.028, 0x8c8175);
  box(1, -1.78, 0.29, 90, 0.28, 0.36, edge);
}
