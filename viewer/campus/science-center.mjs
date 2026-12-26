// Science Center / Zimmer Hall. Registration and limitations in walk/SCIENCE-CENTER.md.
// Feet in the pilot's frame, with local +x toward Oxford Street and +z toward the plaza.
import * as T from "three";
import { drawDoors, entranceSign } from "./science-doors.mjs";
import { drawEastEntry } from "./science-east-entry.mjs";
import { drawWestEntry } from "./science-west-entry.mjs";
export const scienceRow = 8498;
export const isScienceCenter = (b) => b?.[4] === scienceRow && b[0] === "266-18" && b[2] === "BLDG";
const frame = [-1268.529, 582.2708, 1.844187689 - Math.PI / 2];
const concrete = 0xb1a798,
  edge = 0xd5d0c5,
  shade = 0x696561,
  aggregate = 0x675a56,
  dark = 0x393337,
  steel = 0xf3f3ef,
  cap = 0xb7babc,
  red = 0xa22a34,
  roof = 0x787677;
const glazing = [0x344555, 0x425566, 0x4a6271, 0x364350, 0x585961, 0x354956];
const sides = [-1, 1];

function draw(graded) {
  const panels = [],
    glassIndices = [];
  function pane(...corners) {
    const i = panels.length / 3;
    for (const pt of corners) panels.push(...pt);
    glassIndices.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  const pos = [],
    col = [],
    index = [],
    colors = new Map();
  function face(color, ...points) {
    const n = pos.length / 3;
    if (!colors.has(color)) colors.set(color, new T.Color(color));
    const { r, g, b } = colors.get(color);
    for (const p of points) {
      pos.push(...p);
      col.push(r, g, b);
    }
    index.push(n, n + 1, n + 2);
    if (points.length === 4) index.push(n, n + 2, n + 3);
  }
  // Wall from left to right, depth measured outwards. No coincident faces
  // between the projecting sunshades and the glass behind them.
  function wall(x, z, X, Z) {
    const w = Math.hypot(X - x, Z - z),
      c = (X - x) / w,
      s = (Z - z) / w;
    const at = (u, h, d = 0) => [x + c * u - s * d, h, z + s * u + c * d];
    function slab(a, b, y, t, d, D, color, top = color) {
      const A = at(a, y, D),
        B = at(b, y, D),
        C = at(b, t, D),
        E = at(a, t, D);
      face(color, A, B, C, E);
      if (D <= d) return;
      const f = at(a, y, d),
        g = at(b, y, d),
        h = at(b, t, d),
        i = at(a, t, d);
      face(color, g, f, i, h);
      face(color, f, A, E, i);
      face(color, B, g, h, C);
      face(top, E, C, h, i);
      face(color, f, g, B, A);
    }
    const panel = (a, b, y, t, d, color) => slab(a, b, y, t, d, d, color);
    function glass(y, t, n, style = "ribbon", base = 0) {
      const pitch = w / n,
        fins = style === "fins",
        teal = style === "teal";
      for (let j = 0; j < n; j++) {
        const a = j * pitch,
          b = a + pitch,
          id = j * 7 + Math.round((y + 12) * 3);
        const opaque = style === "rib" && j % 6 < 3;
        const color = opaque
          ? aggregate
          : teal
            ? [0x6495a4, 0x5b8a99, 0x3d6173, 0x6d9aa4][id % 4]
            : glazing[id % glazing.length];
        // Darker at the edge of the slab overhead, lighter where the sky is reflected.
        panel(a, b, y, t, base + 0.065, color);
        if (!opaque) for (let k = col.length - 6; k < col.length; k++) col[k] *= 0.53;
        if (!opaque) {
          panel(a, b, t - 1.52, t - 1.31, base + 0.107, 0x939b99);
          panel(a, b, y + 0.17, y + 0.71, base + 0.11, 0x29343b);
          if (fins || style === "lab" || style === "entry") {
            const stripe = style === "entry" ? 1.85 : y + 2.9;
            panel(a, b, stripe, stripe + 0.28, base + 0.121, red);
          }
        }
        slab(
          a,
          a + (fins ? 0.32 : 0.14),
          y,
          t,
          base,
          base + (fins ? 2.3 : 0.27),
          opaque ? shade : teal ? 0x8cb2b9 : steel,
        );
      }
      if (fins) {
        slab(0, w, t - 2.04, t - 1.76, base, base + 2.21, steel);
        slab(0, w, y - 0.12, y + 0.14, base, base + 1.13, cap);
      }
    }
    return { w, at, slab, panel, glass };
  }
  function block(a, b, z, Z, y, t, color, top = roof) {
    const W = wall(a, Z, b, Z);
    W.slab(0, b - a, y, t, z - Z, 0, color, top);
  }

  // Two-storey library and the mathematics terraces. Setbacks and heights
  // read in sequence from the plaza to the two telescope domes (pilot 89).
  const tower = [
    [129.8, 46.3],
    [96.2, 60.1],
    [66.9, 72.7],
    [36.9, 84.5],
    [6.9, 97.9],
    [-23.1, 111.4],
    [-23.1, 124.7],
  ];
  function tier(a, b, z, bottom, top, n) {
    block(a, b, -47, z, bottom, top, concrete);
    const front = wall(a, z, b, z);
    front.glass(bottom + 1.3, top - 2.25, n, "fins");
    for (const y of [bottom + 0.67, top - 1.77]) front.panel(0, b - a, y, y + 0.085, 0.03, shade);
    for (const sign of sides) {
      const side = sign === 1 ? wall(b, z, b, -47) : wall(a, -47, a, z);
      side.glass(bottom + 1.28, top - 2.25, Math.round(side.w / 3.6), "rib");
      side.panel(0, side.w, top - 0.9, top - 0.82, 0.025, shade);
    }
    front.slab(0, b - a, top - 0.21, top + 0.09, -0.16, 0.17, cap);
    for (let i = 1; i < n; i++)
      front.panel((i * (b - a)) / n, (i * (b - a)) / n + 0.075, top - 2.25, top, 0.1, shade);
  }
  for (const [i, [z, t]] of tower.entries()) tier(-9.8, 46.3, z, i ? tower[i - 1][1] : 31.6, t, 9);
  // Only the southern side of the east wing reaches the library. Leave
  // the courtyard open between the library and the glazed eastern addition.
  for (const [y, t, left] of [
    [15, 31.6, -9.8],
    [31.6, 46.3, 46.3],
  ]) {
    block(left, 202, 59, 129.8, y, t, concrete);
    wall(left, 129.8, 202, 129.8).glass(y + 1.28, t - 2.25, Math.round((202 - left) / 6.22), "fins");
    wall(202, 129.8, 202, 59).glass(y + 1.28, t - 2.25, 19, "rib");
    wall(202, 59, left, 59).glass(y + 1.28, t - 2.25, Math.round((202 - left) / 4), "ribbon");
  }
  block(-9.8, 46.3, -47, 59, 15, 31.6, aggregate);
  wall(-9.8, -47, -9.8, 129.8).glass(16.28, 29.35, 49, "rib");
  wall(46.3, 59, 46.3, -47).glass(16.28, 29.35, 29, "rib");
  block(-9.8, 46.3, -47, 110, -5, 15, dark);
  block(20, 46.3, 110, 123, -5, 15, dark);
  wall(29.8, 123, 46.3, 123).glass(-4, 14.8, 4, "entry");
  block(46.3, 202, 59, 123, -5, 15, dark);
  wall(46.3, 123, 202, 123).glass(-5, 14.8, 33, "entry");
  wall(-9.8, 101, -9.8, 123).glass(-4, 14.8, 5, "entry");
  wall(46.3, 123, 46.3, -1).glass(-2, 14.8, 26, "ribbon");
  wall(202, 59, 46.3, 59).glass(-2, 14.8, 34, "ribbon");
  wall(202, 123, 202, 59).glass(-4, 14.8, 17, "rib");
  for (let i = 0; i < 7; i++) {
    const x = 39 + i * 26;
    block(x - 0.7, x + 0.7, 122, 124, -5, 15, concrete);
    block(x - 0.7, x + 0.7, 120, 129.76, 13.53, 14.98, concrete);
  }
  drawDoors({ wall, block, face, pane, graded });
  block(-31, -9.8, 94, 101, -5, 18.85, shade);
  wall(-31, 101, -9.8, 101).glass(-3, 16.5, 5, "entry");
  block(-31, -9.8, 94, 130, 16, 19, concrete);
  for (const x of [-29, -24, -19, -14]) block(x - 0.13, x + 0.13, 125, 125.3, -4, 16, steel);

  // East and west glazed additions, based on the LWA axonometric.
  function addition(a, b, z, Z, levels) {
    const floor = 14.95;
    block(a, b, z, Z, -5, levels * floor, 0x7798a1);
    const facades = [wall(b, z, a, z), wall(a, z, a, Z)];
    if (a !== -201) facades.push(wall(a, Z, b, Z));
    if (b !== 202) facades.push(wall(b, Z, b, z));
    for (const W of facades) {
      for (let i = 0; i < levels; i++) {
        W.glass(i ? i * floor : -4, (i + 1) * floor - 1.25, Math.round(W.w / 3.22), "teal");
        W.slab(0, W.w, (i + 1) * floor - 1.23, (i + 1) * floor, 0, 0.44, 0x90b7bc);
      }
    }
  }
  addition(143, 202, -39, 58.98, 4);
  addition(-201, -152, -108, -47, 5);
  drawEastEntry({ wall, block, face, graded });
  drawWestEntry({ wall, block, face, floor: 0.35 });

  // The north laboratory slab is incomplete in the pilot mesh. Its rear
  // piers follow the repeated 24 ft returns in the snapshot footprint.
  block(-152, 202, -108, -47, -5, 83, concrete);
  for (let i = 0; i < 5; i++) {
    const y = i ? i * 14 : -3;
    wall(202, -108, -152, -108).glass(y, (i + 1) * 14 - 1.65, 89, "lab");
    wall(-152, -47, -9.91, -47).glass(y, (i + 1) * 14 - 1.65, 36, "lab");
    wall(46.4, -47, 202, -47).glass(y, (i + 1) * 14 - 1.65, 39, "lab");
    wall(202, -47, 202, -108).glass(y, (i + 1) * 14 - 1.65, 15, "rib");
  }
  for (let i = 0; i < 15; i++) {
    const x = -148.7 + 24 * i;
    block(x - 3.65, x + 3.65, -116, -107, -5, 74, aggregate);
    block(x - 3.8, x + 3.8, -116.25, -107, 74, 74.8, cap);
  }
  block(-152, 202, -108.3, -46.8, 70, 83, aggregate);
  for (const [x, X] of [
    [-152, -112],
    [92, 132],
    [162, 202],
  ]) {
    block(x, X, -108, -46.8, 83, 103, aggregate);
  }

  function round(x, z, r, y, t, color, dome = false) {
    const levels = dome ? 8 : 1,
      count = 32;
    const p = (i, j) => {
      const a = (i * Math.PI * 2) / count,
        b = dome ? (j * Math.PI) / 16 : 0;
      return [
        x + r * Math.cos(a) * Math.cos(b),
        y + (t - y) * (dome ? Math.sin(b) : j),
        z + r * Math.sin(a) * Math.cos(b),
      ];
    };
    for (let i = 0; i < count; i++) {
      for (let j = 0; j < levels; j++) {
        const color1 = dome && i % 8 === 0 ? cap : color;
        if (dome && j === levels - 1) face(color1, p(i, j), p(i, j + 1), p(i + 1, j));
        else face(color1, p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j));
      }
      if (!dome) face(color, p(i, 1), [x, t, z], p(i + 1, 1));
    }
  }
  for (const [x, r, y] of [
    [3, 11.4, 128.1],
    [34.6, 7.64, 131.1],
  ]) {
    round(x, -43, r, 124.7, y, cap);
    round(x, -43, r, y, 139.2, steel, true);
  }
  for (const x of [-70, 74]) {
    block(x - 2.5, x + 2.5, -90, -55, 83, 112, edge);
    round(x, -55, 2.5, 83, 112, steel);
    round(x, -90, 2.5, 83, 112, steel);
  }
  for (const x of [-132, 112, 182]) round(x, -77, 11.4, 103, 108, edge);

  // Fan-shaped lecture theatres. Follow the south-west perimeter with
  // faceted aggregate panels, then raise the exposed roof trusses above it.
  const plan = [
    [-201, -47],
    [-9.8, -47],
    [-9.8, 101],
    [-31, 101],
    [-34, 120],
    [-50, 120],
    [-114, 83],
    [-112, 79],
    [-125, 77],
    [-132, 88],
    [-150, 77],
    [-144, 66],
    [-153, 55],
    [-155, 59],
    [-225, 18],
    [-225, 7],
    [-214, -3],
    [-214, -39],
    [-201, -39],
  ];
  const pts = plan.map(([x, z]) => new T.Vector2(x, z));
  for (const f of T.ShapeUtils.triangulateShape(pts, []))
    face(roof, ...f.map((i) => [plan[i][0], 19, plan[i][1]]));
  for (let i = 0; i < plan.length; i++) {
    const W = wall(...plan[(i + 1) % plan.length], ...plan[i]);
    if (i === 2) continue; // Replaced by the glazed link to the tower.
    const n = Math.ceil(W.w / 5.65);
    for (let j = 0; j < n; j++) {
      W.panel((j * W.w) / n, ((j + 1) * W.w) / n, -5, 19, 0, [0x6e5e58, 0x635653, 0x6d605e][j % 3]);
      W.panel((j * W.w) / n, (j * W.w) / n + 0.08, -5, 19, 0.05, 0x98857c);
    }
    if (i === 5 || i === 13) {
      const [x, , z] = W.at(16, 0),
        [X, , Z] = W.at(W.w - 16, 0);
      wall(x, z, X, Z).glass(-2, 5, Math.round((W.w - 32) / 4), "ribbon");
      for (const sign of sides) {
        const a = sign === 1 ? 0 : W.w,
          b = a + sign * 17;
        face(concrete, W.at(a, -5, 0.39), W.at(b, -5, 0.39), W.at(b, 5, 0.39), W.at(a, 17, 0.39));
      }
    }
  }
  const bay = wall(-225, 18, -50, 120);
  for (let i = 0; i < 4; i++) {
    const m = 25 + i * 50;
    for (const s of sides) {
      const a = m + s * 23;
      const p = (d, h) => bay.at(a, 19 + h, d),
        q = (d, h) => bay.at(m, 30 + h, d);
      face(0x493f40, p(-4, 0), q(-4, 0), q(-4, 1.8), p(-4, 1.8));
      face(0x493f40, p(-5, 0), q(-5, 0), q(-5, 1.8), p(-5, 1.8));
      face(0x675c56, p(-4, 1.8), q(-4, 1.8), q(-5, 1.8), p(-5, 1.8));
      if (s === 1) face(0x584d49, q(-4, 0), q(-60, 0), q(-60, 1.42), q(-4, 1.42));
      face(0x888483, p(-5, 0), q(-5, 0), q(-60, 0), p(-60, 0));
      face(0x675c56, p(-60, 0), q(-60, 0), bay.at(m, 19, -60));
    }
  }
  const lift = wall(-150, 77, -132, 88);
  lift.slab(0, lift.w, 13.4, 34, -31, 0.6, concrete);
  lift.slab(0, lift.w, -4, 13.4, 0, 0.19, dark);
  for (let j = 0; j < 5; j++) {
    const a = (j * lift.w) / 5;
    lift.panel(a + 0.17, a + lift.w / 5 - 0.17, -3, 9, 0.24, glazing[j]);
    lift.panel(a + 0.17, a + lift.w / 5 - 0.17, 1.85, 2.13, 0.28, red);
  }
  for (let i = 1; i < 4; i++) lift.panel((i * lift.w) / 4, (i * lift.w) / 4 + 0.11, 13.4, 34, 0.63, shade);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(col, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  const glazingMesh = new T.BufferGeometry();
  glazingMesh.setAttribute("position", new T.Float32BufferAttribute(panels, 3));
  glazingMesh.setIndex(glassIndices);
  glazingMesh.computeVertexNormals();
  return { geometry, glazingMesh };
}

const templates = new Map();
export function createScienceCenter(graded = true, finishGlass) {
  const group = new T.Group();
  group.name = "Science Center";
  group.userData.ownFoundation = true;
  group.rotation.y = frame[2];
  group.position.set(frame[0], 0.35, frame[1]);
  if (!templates.has(graded)) templates.set(graded, draw(graded));
  const { geometry, glazingMesh } = templates.get(graded);
  const mesh = new T.Mesh(
    geometry.clone(),
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
  );
  mesh.name = "Science Center · exterior";
  mesh.userData.landmarkRow = scienceRow;
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
  const mat = new T.MeshLambertMaterial({
    color: 0x69858b,
    side: T.DoubleSide,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });
  finishGlass?.(mat);
  const glass = new T.Mesh(glazingMesh.clone(), mat);
  glass.name = "Science Center · entrance glass";
  glass.userData.landmarkRow = scienceRow;
  group.add(glass);
  const label = entranceSign();
  if (label) {
    label.userData.landmarkRow = scienceRow;
    label.position.y = (graded ? -1.09 : 0.18) + 8.3;
    group.add(label);
  }
  return group;
}

// The mapped roofline would stop walkers outside the recessed entrances.
// Substitute the ground-floor returns on the local collision copy only.
export function scienceWalls(b) {
  if (!isScienceCenter(b)) return b;
  const [east, south, angle] = frame,
    c = Math.cos(angle),
    s = Math.sin(angle);
  const point = ([x, z]) => [10 * (east + c * x + s * z), 10 * (-south + s * x - c * z)];
  const [[outline, ...holes], ...rest] = b[3];
  const ring = outline.slice();
  function replace(start, end, points) {
    const find = (p) => {
      const [a, b] = point(p);
      return ring.findIndex((v, i) => i % 2 === 0 && Math.hypot(a - v, b - ring[i + 1]) < 8);
    };
    const i = find(start),
      j = find(end);
    if (i >= 0 && j >= i) ring.splice(i, j - i + 2, ...points.flatMap(point));
  }
  replace(
    [194, -47],
    [202, -38],
    [
      [194.5, -47],
      [194.5, -39],
      [202, -39],
    ],
  );
  replace(
    [34, 130],
    [-9, 130],
    [
      [34, 130],
      [30, 130],
      [30, 125.4],
      [20, 125.4],
      [20, 123],
      [15.25, 123],
      [15.25, 124],
      [14.1, 124],
      [14.1, 123],
      [-8.75, 123],
      [-8.75, 124],
      [-9.8, 124],
    ],
  );
  replace(
    [-214, -39],
    [-222, -59],
    [
      [-214, -39],
      [-205.5, -39],
      [-205.5, -58.5],
      [-222, -58.5],
    ],
  );
  replace(
    [-1, -108],
    [15, -108],
    [
      [-1, -108],
      [0, -108],
      [0, -115],
      [14.5, -115],
      [14.5, -108],
      [15, -108],
    ],
  );
  // Include the drop at the edge of the Oxford Street terrace, the two
  // west stair cheeks and the center rails. Keep both ramp ends open.
  const rails = [
    [
      [218.7, -56],
      [220.27, -56],
      [220.27, -42],
      [218.7, -42],
    ],
    [
      [218.3, -67.3],
      [218.3, -38.6],
      [208.4, -38.6],
      [216.1, 58.8],
      [216.35, 58.8],
      [208.65, -38.3],
      [218.65, -38.3],
      [218.65, -67.3],
    ],
    [
      [210.28, -68.4],
      [210.42, -68.4],
      [210.42, -58.1],
      [210.28, -58.1],
    ],
    [
      [-227, -58.88],
      [-222, -58.88],
      [-222, -58.2],
      [-227, -58.2],
    ],
    [
      [-227, -39.6],
      [-214, -39.6],
      [-214, -38.92],
      [-227, -38.92],
    ],
    [
      [-226.65, -48.97],
      [-221.35, -48.97],
      [-221.35, -48.82],
      [-226.65, -48.82],
    ],
  ].map((points) => [points.flatMap(point)]);
  return Object.assign([...b], { 3: [[ring, ...holes], ...rest, ...rails], box: b.box });
}
