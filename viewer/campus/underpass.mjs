// Cambridge Street under Science Center Plaza. Survey feet east and north.
// Cross-sections follow the city's two pavement polygons and the retaining
// lines. The vertical profile and lining are illustrative. See walk/UNDERPASS.md.
import * as T from "three";
import { drawPortalSigns } from "./underpass-signs.mjs";
import { cutPolygons } from "../cut-ground.mjs";

const west = [-1498.1, -738.8],
  east = [-1129.9, -834.3];
export const span = Math.hypot(east[0] - west[0], east[1] - west[1]);
const c = (east[0] - west[0]) / span,
  s = (east[1] - west[1]) / span;
export function deckPoint(u, v) {
  return [west[0] + c * u - s * v, west[1] + s * u + c * v];
}
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const row = (u) => [deckPoint(u, -37), deckPoint(u, 37), 1];
const [ws, wn] = row(0),
  [es, en] = row(span);
const fork = [-1541, -732],
  split = [-935, -900];
// A continuous ribbon through the two portals, with separate forks on
// both approaches. Each station is [right edge, left edge, share of drop].
const runs = [
  [
    [[-1850, -648], [-1827, -610], 0],
    [[-1760, -700], [-1740, -667], 0.31],
    [[-1660, -722], [-1658, -686], 0.65],
    [[-1584, -725], [-1580, -689], 0.86],
    [fork, [-1532, -694], 0.97],
    [west, wn, 1],
  ],
  [
    [[-1716, -897], [-1755, -899], 0],
    [[-1694, -845], [-1720, -825], 0.19],
    [[-1660, -814], [-1688, -788], 0.4],
    [[-1628, -796], [-1640, -755], 0.65],
    [[-1584, -780], [-1592, -740], 0.86],
    [[-1547, -774], fork, 0.97],
    [ws, west, 1],
  ],
  [row(0), row(span)],
  [
    [es, en, 1],
    [[-1041, -900], [-1029, -820], 0.9],
    [[-983, -915], [-972, -828], 0.72],
    [split, [-928, -834], 0.57],
  ],
  [
    [split, [-928, -834], 0.57],
    [[-850, -899], [-845, -849], 0.33],
    [[-728, -917], [-724, -860], 0],
  ],
  [
    [[-983, -915], split, 0.72],
    [[-938, -935], [-907, -924], 0.48],
    [[-880, -985], [-858, -966], 0.19],
    [[-838, -1021], [-818, -1000], 0],
  ],
];
// The Broadway turn leaves the southern edge rather than crossing another road.
const sections = runs.flatMap((run, branch) =>
  run.slice(1).map(([d, e, end], i) => {
    const [a, b, start] = run[i];
    const ring = [a, d, e, b];
    const x = ring.map((p) => p[0]),
      y = ring.map((p) => p[1]);
    return {
      a,
      b,
      d,
      e,
      start,
      end,
      ring,
      branch,
      i,
      minX: Math.min(...x),
      maxX: Math.max(...x),
      minY: Math.min(...y),
      maxY: Math.max(...y),
    };
  }),
);
const inside = (x, y, points) =>
  points.every(([a, b], i) => {
    const [d, e] = points[(i + 1) % points.length];
    return (d - a) * (y - b) - (e - b) * (x - a) >= -0.01;
  });
function sectionAt(x, y) {
  if (x < -1851 || x > -723 || y < -1022 || y > -609) return;
  return sections.find(
    (p) =>
      x >= p.minX - 0.01 &&
      x <= p.maxX + 0.01 &&
      y >= p.minY - 0.01 &&
      y <= p.maxY + 0.01 &&
      inside(x, y, p.ring),
  );
}
// The measured surface dips at both approaches and rises over the deck.
// Interpolate toward a level roadway below the lid, avoiding a second dip.
function grade(terrain, x, y, t) {
  const ground = terrain.elevationAt(x, y);
  return ground + ((terrain.enabled ? 3 : -18.5) - ground) * t;
}
// Broadway shares the sloping side of the east approach. Interpolate
// both ends of that edge so there is no vertical step when turning.
function dropAt(branch, i, start, end, t, f) {
  const initial = branch === 5 && i === 0 ? start + (0.57 - start) * f : start;
  return initial + (end - initial) * t;
}
function fraction(p, x, y) {
  const distance = ([a, b], [c, d]) =>
    Math.abs((c - a) * (y - b) - (d - b) * (x - a)) / Math.hypot(c - a, d - b);
  const left = distance(p.a, p.b),
    right = distance(p.d, p.e);
  const south = distance(p.a, p.d),
    north = distance(p.b, p.e);
  return dropAt(p.branch, p.i, p.start, p.end, left / (left + right), south / (south + north));
}
export function roadLevel(terrain, x, y, lower) {
  const p = sectionAt(x, y);
  if (!p || (p.branch === 2 && !lower)) return null;
  return grade(terrain, x, y, fraction(p, x, y));
}
export const overTunnel = (x, y) => sectionAt(x, y)?.branch === 2;
// Keep a pedestrian on the deck when approaching from the Yard. Enter the
// lower level longitudinally from an open ramp. A long wheel event must
// not skip across a retaining wall or the lip of the deck.
export function roadStep(from, to, lower) {
  const n = Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 2);
  let previous = sectionAt(...from);
  if (previous && previous.branch !== 2) lower = true;
  if (!previous) lower = false;
  for (let i = 1; i <= n; i++) {
    const [x, y] = mix(from, to, i / n),
      p = sectionAt(x, y);
    if (p !== previous) {
      const open = p && p.branch !== 2;
      if (open && !lower && fraction(p, x, y) > 0.08) return null;
      if (!p && previous && lower && fraction(previous, x, y) > 0.08) return null;

      lower = !!p && (open || lower);
      previous = p;
    }
  }
  return lower;
}

export function cutUnderpass(batches) {
  const rings = sections.map((p) => p.ring);
  for (const b of Object.values(batches)) cutPolygons(b, rings);
}
export function replacedRun(id, kind) {
  return (
    (kind === "RETWALL" && [7, 8, 2615, 3813].includes(id)) ||
    (kind === "WALL" && [4554, 4556, 4557].includes(id))
  );
}
export const onRoad = (x, y) => !!sectionAt(x, y);

// Keep the roadway and its soffit separate from the terrain drape. The
// plaza is a second, draped surface directly above the closed tunnel roof.
export function drawUnderpass(group, terrain) {
  const pos = [],
    col = [],
    lit = [],
    glow = [];
  const colors = new Map();
  const vertex = (p, y) => [p[0], y, -p[1]];
  function quad(tint, a, b, c, d, light = false) {
    if (!colors.has(tint)) colors.set(tint, new T.Color(tint).toArray());
    const rgb = colors.get(tint);
    for (const p of [a, b, c, a, c, d]) {
      (light ? lit : pos).push(...p);
      (light ? glow : col).push(...rgb);
    }
  }
  function mount(name, verts, colors, lights) {
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const Mat = lights ? T.MeshBasicMaterial : T.MeshLambertMaterial;
    const mesh = new T.Mesh(geo, new Mat({ vertexColors: true, side: T.DoubleSide }));
    mesh.name = name;
    mesh.receiveShadow = mesh.castShadow = !lights;
    group.add(mesh);
  }
  const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const level = ([e, n]) => terrain.elevationAt(e, n);
  const ceiling = terrain.enabled ? 19 : -2.5;
  const concrete = 0xaaa69d,
    stone = 0xc3c0b6,
    seam = 0x5a5a57,
    dark = 0x363632;
  const piece = (p, h) => vertex(p, level(p) + h);
  for (const { branch, i, a, b, d, e, start, end } of sections) {
    const tunnel = branch === 2,
      divided = tunnel || branch === 3;
    const count = Math.ceil(Math.max(distance(a, d), distance(b, e)) / 9);
    const station = (t) => {
      const right = mix(a, d, t),
        left = mix(b, e, t);
      const pt = (f) => mix(right, left, f);
      const drop = (f) => dropAt(branch, i, start, end, t, f);
      const floor = (f, h = 0) => {
        const p = pt(f);
        return vertex(p, grade(terrain, ...p, drop(f)) + h);
      };
      return { floor, pt, drop, width: distance(left, right) };
    };
    for (let j = 0; j < count; j++) {
      const A = station(j / count),
        B = station((j + 1) / count);
      // R-C-10 shows two 12 ft lanes in each direction. Measure paint
      // from the median in the bore, then blend it into the ramp widths.
      const strip = (x, y, h, tint) => {
        quad(tint, A.floor(x, h), B.floor(x, h), B.floor(y, h), A.floor(y, h));
      };
      const n = divided ? 8 : 4;
      for (let k = 0; k < n; k++) strip(k / n, (k + 1) / n, 0, tunnel ? 0x47474a : 0x555557);
      const paint = (offset, w, color) => {
        const at = (p, d) => p.floor(0.5 + (offset + d) / p.width, 0.085);
        quad(color, at(A, -w / 2), at(B, -w / 2), at(B, w / 2), at(A, w / 2));
      };
      if (divided) {
        for (const sign of [-1, 1]) {
          if (j % 4 === 0) paint(sign * 17.25, 0.38, 0xe2dfce);
          paint(sign * 5.25, 0.4, 0xfabb47);
          const lip = (p, h) => p.floor(0.5 + (sign * 2.75) / p.width, h);
          quad(0x867f71, lip(A, 0), lip(B, 0), lip(B, 0.62), lip(A, 0.62));
          quad(0xa9a69a, lip(A, 0.62), lip(B, 0.62), B.floor(0.5, 0.62), A.floor(0.5, 0.62));
          if (tunnel) paint(sign * 29.25, 0.38, 0xe2dfce);
        }
      } else if (j % 4 === 0) paint(0, 0.38, 0xe2dfce);
      for (const side of [0, 1]) {
        // The two traffic directions share one open throat up to the
        // fork. Keep the Broadway turning lane clear of a side wall too.
        if (branch === 3 && i === 2 && side === 0) continue;
        if (branch < 2 && i === runs[branch].length - 2 && side === branch) continue;
        const sign = side === 0 ? 1 : -1;
        const K = (s, offset) => side + (sign * offset) / s.width;
        const bottom = (s, h = 0, o = 0) => s.floor(K(s, o), h);
        const top = (s, h = 0, o = 0) => piece(s.pt(K(s, o)), h);
        const wall = (s) => (tunnel ? vertex(s.pt(side), ceiling + 0.2) : top(s, 0.48));
        quad(tunnel ? 0x898880 : concrete, bottom(A, -0.4), bottom(B, -0.4), wall(B), wall(A));
        quad(0x77756c, bottom(A, 0, 1.55), bottom(B, 0, 1.55), bottom(B, 0.73, 1.55), bottom(A, 0.73, 1.55));
        quad(stone, bottom(A, 0.73, 1.55), bottom(B, 0.73, 1.55), bottom(B, 0.73), bottom(A, 0.73));
        if (!tunnel)
          quad(
            0xd4d3c5,
            bottom(A, 0.105, 2.7),
            bottom(B, 0.105, 2.7),
            bottom(B, 0.105, 3.05),
            bottom(A, 0.105, 3.05),
          );
        if (tunnel) {
          for (const h of [2.1, 10.5, 14.8])
            quad(
              h === 10.5 ? 0x884f3b : seam,
              bottom(A, h, 0.1),
              bottom(B, h, 0.1),
              bottom(B, h + 0.32, 0.1),
              bottom(A, h + 0.32, 0.1),
            );
        } else {
          // Coping and a guard along the outside of each open cut.
          const H = (s) => 0.48 + 2.6 * Math.min(1, s.drop(side) * 5);
          for (const o of [-0.48, 0.45])
            quad(0x98958c, top(A, -0.2, o), top(B, -0.2, o), top(B, H(B), o), top(A, H(A), o));
          quad(stone, top(A, H(A), -0.48), top(B, H(B), -0.48), top(B, H(B), 0.45), top(A, H(A), 0.45));
        }
        const endPoint = mix(A.pt(side), B.pt(side), 0.018);
        const low = bottom(A, 0.75, 0.04),
          high = tunnel ? vertex(A.pt(K(A, 0.04)), ceiling) : top(A, 0.4, 0.04);
        quad(seam, low, vertex(endPoint, low[1]), vertex(endPoint, high[1]), high);
      }
    }
  }
  // Short vertical end faces close the median at both merges.
  for (const [a, b, t] of [row(0), runs[3].at(-1)]) {
    const point = (k, h) => {
      const p = mix(a, b, 0.5 + k / distance(a, b));
      return vertex(p, grade(terrain, ...p, t) + h);
    };
    quad(0x867f71, point(-2.75, 0), point(2.75, 0), point(2.75, 0.62), point(-2.75, 0.62));
  }
  const pt = (u, v, h) => vertex(deckPoint(u, v), h);
  for (let k = 0; k < 24; k++) {
    const u = (k * span) / 24,
      v = ((k + 1) * span) / 24;
    quad(0x626361, pt(u, -37, ceiling), pt(v, -37, ceiling), pt(v, 37, ceiling), pt(u, 37, ceiling));
    quad(
      dark,
      pt(u, -37, ceiling - 0.08),
      pt(u + 0.38, -37, ceiling - 0.08),
      pt(u + 0.38, 37, ceiling - 0.08),
      pt(u, 37, ceiling - 0.08),
    );
    for (const lateral of [-28, -8, 8, 28]) {
      const panel = (a, b, w, h, color, on) =>
        quad(
          color,
          pt(a, lateral - w, h),
          pt(b, lateral - w, h),
          pt(b, lateral + w, h),
          pt(a, lateral + w, h),
          on,
        );
      panel(u, v, 0.88, ceiling - 0.16, 0x2d3030, false);
      panel(u + 1, v - 1, 0.46, ceiling - 0.22, 0xffedc5, true);
    }
  }
  // Each parapet has a continuous sill and a row of precast fins.
  for (const u of [0, span]) {
    const facing = u === 0 ? -1 : 1;
    const cap = (v, h, o = 0) => piece(deckPoint(u + o * facing, v), h);
    function band(v, w, h, H, o, D, tint) {
      for (const x of [o, D]) quad(tint, cap(v, h, x), cap(w, h, x), cap(w, H, x), cap(v, H, x));
      for (const t of [v, w]) quad(tint, cap(t, h, o), cap(t, h, D), cap(t, H, D), cap(t, H, o));
      quad(tint, cap(v, H, o), cap(w, H, o), cap(w, H, D), cap(v, H, D));
    }
    for (let j = 0; j < 50; j++) {
      const l = -37 + (74 * j) / 50,
        r = l + 74 / 50;
      quad(concrete, pt(u, l, ceiling), pt(u, r, ceiling), cap(r, 0.6), cap(l, 0.6));
      band(l, r, 0.45, 1.2, -0.65, 0.42, stone);
      band(l, l + 0.75, 1.2, 3.7, -0.54, 0.29, 0xd7d4c8);
      band(l, r, 3.7, 4.01, -0.7, 0.43, stone);
    }
  }
  drawPortalSigns(group, deckPoint, span, ceiling);
  mount("Cambridge Street underpass", pos, col, false);
  mount("Underpass lights", lit, glow, true);
}
