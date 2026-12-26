// West end of the public arcade. Positions in Science Center local feet.
// Existing conditions on sheets 3–5 of Cambridge Historical Commission
// case 5482. See walk/SCIENCE-CENTER.md for older, conflicting evidence.
import * as T from "three";
import { scienceLettering } from "./science-doors.mjs";

const metal = 0xc7cac9,
  granite = 0x625956,
  joint = 0x403a38,
  lintel = 0x948d83,
  red = 0x912f34,
  deep = 0x282a30;

export function drawWestEntry({ wall, block, face, floor }) {
  // Channel glass returns over the canopy, interrupted by three narrow
  // strips of clear glass. Each story has its own continuous sill.
  const light = wall(-201, -47, -152, -47);
  for (let i = 0; i < 5; i++) {
    const h = i ? 14.95 * i : -5,
      t = (i + 1) * 14.95;
    const glass = i < 2 ? 0x65818b : 0xa2bdc2;
    light.panel(0, light.w, h, t, 0.06, glass);
    for (let j = 0; j < 42; j++) {
      const u = (j * light.w) / 42;
      light.panel(u, u + 0.082, h, t, 0.11, 0x73949c);
    }
    for (const u of [9.33, 23.33, 37.33]) {
      light.panel(u, u + 2.36, h, t, 0.15, i === 3 ? 0x536671 : 0x445863);
      for (const x of [u, u + 2.36]) light.panel(x, x + 0.13, h, t, 0.18, metal);
      for (const y of [t - 9.8, t - 5]) light.panel(u, u + 2.36, y, y + 0.17, 0.19, metal);
    }
    light.slab(0, light.w, t - 0.33, t, 0, 0.34, metal);
  }
  // Projecting end wall. The glazed room above fans out to meet the
  // south face of the channel-glass extension.
  block(-222, -201, -69, -58.5, -5, 44, granite);
  const end = wall(-222, -69, -222, -58.5);
  for (let i = 1; i < 3; i++) end.panel(i * 3.5, i * 3.5 + 0.08, -4, 44, 0.025, joint);
  for (const h of [14, 29]) end.panel(0, 10.5, h, h + 0.1, 0.025, joint);
  const wedge = [
    [-222, -58.5],
    [-201, -47],
    [-201, -58.5],
  ];
  for (const h of [27, 44, 59.8]) face(h === 44 ? metal : lintel, ...wedge.map(([x, z]) => [x, h, z]));
  const angle = wall(-222, -58.5, -201, -47);
  angle.panel(0, angle.w, 27, 44, 0, granite);
  for (let i = 1; i < 6; i++) angle.panel((i * angle.w) / 6, (i * angle.w) / 6 + 0.09, 27, 44, 0.03, joint);
  for (const W of [angle, end]) {
    const n = Math.round(W.w / 3.65);
    W.panel(0, W.w, 44, 59.8, 0.05, metal);
    for (let i = 0; i < n; i++) {
      const a = (W.w * i) / n,
        b = (W.w * (i + 1)) / n;
      W.panel(a, b, 47, 59.5, 0.07, i % 2 ? 0x7295a0 : 0x789ca9);
      W.slab(a, a + 0.16, 44, 59.8, 0, 0.27, metal);
    }
    W.slab(0, W.w, 57.9, 58.1, 0, 0.19, metal);
  }
  wall(-201, -69, -222, -69).panel(0, 21, 44, 59.8, 0, 0x789ca9);

  // The doors sit deep under a flat, downlit canopy. The band of
  // clerestory glazing on the left rises above the canopy.
  block(-205, -201, -58.5, -39, -5, 16, lintel);
  block(-221.88, -205, -58.5, -39, 10.75, 11.35, 0x84715e, lintel);
  block(-222, -221.89, -58.5, -39, 10.7, 11.46, metal);
  block(-214, -205, -57.9, -39, 11.35, 16, 0x607681);
  block(-214.3, -205, -58.3, -39, 15.7, 17.5, lintel);
  for (const z of [-57.8, -54, -50, -46, -42]) block(-214.16, -214, z, z + 0.13, 11.35, 15.7, metal);
  for (const x of [-218.5, -209]) {
    for (const z of [-54, -44]) {
      const point = (i) => [
        x + 0.41 * Math.cos((i * Math.PI) / 6),
        10.69,
        z + 0.41 * Math.sin((i * Math.PI) / 6),
      ];
      for (let i = 0; i < 12; i++) face(deep, [x, 10.69, z], point(i), point(i + 1));
    }
  }
  const left = wall(-222, -58.5, -205, -58.5);
  for (let i = 0; i < 5; i++) {
    left.panel(i * 3.4 + 0.06, (i + 1) * 3.4, floor, 10.75, 0.04, 0x8a6e60);
  }
  const portal = wall(-205, -58.5, -205, -39.3);
  const bronze = 0xb38e65;
  portal.panel(0, 19.2, floor, 10.75, 0.03, deep);
  for (let i = 0; i < 5; i++) {
    const a = i * 3.73 + 0.275,
      b = a + 3.73;
    portal.panel(a + 0.035, b - 0.035, floor, floor + 7.45, 0.09, bronze);
    portal.panel(a + 0.48, b - 0.48, floor + 0.65, floor + 3.29, 0.14, 0x3b4143);
    portal.panel(a + 0.48, b - 0.48, floor + 3.95, floor + 6.79, 0.14, i % 2 ? 0x525451 : 0x474c50);
    const u = i % 2 ? a + 0.18 : b - 0.3;
    portal.slab(u, u + 0.12, floor + 3.05, floor + 4.1, 0.11, 0.32, 0x695342);
    portal.slab(
      u - (i % 2 ? 0 : 0.5),
      u + (i % 2 ? 0.62 : 0.12),
      floor + 3.45,
      floor + 3.59,
      0.3,
      0.58,
      metal,
    );
  }
  for (let i = 0; i < 3; i++) {
    portal.panel(i * 6.4 + 0.08, (i + 1) * 6.4, floor + 8.5, 10.7, 0.1, i === 2 ? 0x55656a : 0x414d50);
  }
  portal.slab(0.21, 18.99, floor + 7.45, floor + 8.5, 0.1, 0.64, 0x997957);
  portal.slab(0, 19.2, floor, floor + 0.16, 0.08, 0.23, metal);

  // Low red stripe continues around the glazed return, then ends at the
  // aggregate panel and the dark louver beside the lecture halls.
  block(-214, -205, -39.3, -39, -5, 15.6, lintel);
  for (const [W, n] of [
    [wall(-205, -39.3, -214, -39.3), 2],
    [wall(-214, -39.3, -214, -20), 5],
  ]) {
    W.panel(0, W.w, -4, 15.6, 0.14, lintel);
    for (let i = 0; i < n; i++) {
      const a = (i * W.w) / n,
        b = ((i + 1) * W.w) / n;
      W.panel(a, b, floor + 0.22, 10.68, 0.2, [0x736861, 0x65737a, 0x776f68][i % 3]);
      W.panel(a, b, floor + 0.22, floor + 2.55, 0.24, 0x566368);
      W.panel(a + 0.28, b - 0.22, floor + 7.18, floor + 7.39, 0.24, 0xcbba9d);
      W.slab(a, a + 0.2, floor, 10.74, 0.2, 0.43, metal);
      W.panel(a, b, floor + 2.55, floor + 2.87, 0.24, red);
    }
    W.slab(0, W.w, 10.68, 11.15, 0.15, 0.46, metal);
  }
  const louver = wall(-214, -8, -214, -4);
  louver.panel(0, 4, floor, 10.7, 0.19, deep);
  for (let j = 0; j < 23; j++) louver.panel(0, 4, floor + j * 0.45, floor + j * 0.45 + 0.19, 0.29, 0x747573);
}

const theta = 1.844187689 - Math.PI / 2,
  c = Math.cos(theta),
  s = Math.sin(theta);
const east = -1268.529,
  north = -582.2708;
const surface = (terrain, x, z) => terrain.elevationAt(east + c * x + s * z, north + s * x - c * z) + 0.39;
const top = (base) => base + 0.35;
const count = 5;
function stair(terrain, x, base) {
  const y = surface(terrain, -227, -46);
  const step = Math.min(count, 1 + Math.floor(((x + 227) * count) / 5));
  return T.MathUtils.lerp(y, top(base), step / count);
}

export function westApproachLevel(terrain, e, n, base) {
  const x = c * (e - east) + s * (n - north);
  const z = s * (e - east) - c * (n - north);
  if (x < -227 || x > -205 || z > -39.3 || z < -58.5) return null;
  return x >= -222 ? top(base) : stair(terrain, x, base);
}

// Five risers as in the existing-conditions survey. Refit the bottom
// to the rendered footpath each time terrain is switched on or off.
export function drawWestApproach(group, terrain, base) {
  const pos = [],
    col = [],
    indices = [];
  const stone = 0xb5a899,
    rail = 0x969693;
  const y = top(base);
  function quad(tint, a, b, d, f) {
    const n = pos.length / 3;
    const { r, g, b: blue } = new T.Color(tint);
    for (const p of [a, b, d, f]) {
      pos.push(...p);
      col.push(r, g, blue);
    }
    indices.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  // A sloped rectangular prism, with optional grade on either axis.
  function box(tint, x, X, z, Z, h, thickness, dx = 0, dz = 0) {
    const a = [x, h, z],
      b = [x, h + dz, Z],
      c = [X, h + dz + dx, Z],
      d = [X, h + dx, z];
    const corners = [a, b, c, d];
    const below = corners.map(([u, v, w]) => [u, v - thickness, w]);
    quad(tint, ...corners);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      quad(tint, corners[i], below[i], below[j], corners[j]);
    }
    quad(tint, ...below.reverse());
  }
  box(stone, -222, -205, -58.5, -39.3, y, 4);
  const start = surface(terrain, -227, -46);
  for (let j = 0; j < count; j++) {
    const x = -227 + (5 * j) / count,
      X = -227 + (5 * (j + 1)) / count;
    const h = stair(terrain, (x + X) / 2, base);
    box(j % 2 ? stone : 0xaea291, x, X, -58.5, -39.3, h, 3);
    quad(
      0x776d62,
      [x - 0.01, h, -58.5],
      [x - 0.01, h, -39.3],
      [x - 0.01, h - 0.045, -39.3],
      [x - 0.01, h - 0.045, -58.5],
    );
  }
  for (const z of [-58.88, -39.6]) {
    box(lintel, -227, -222, z, z + 0.68, start + 2.32, 4, y - start);
    box(lintel, -222, -214, z, z + 0.68, y + 2.32, 5);
  }
  // The two bars of the single center rail meet the posts at both ends.
  for (const h of [1.73, 3.1])
    box(rail, -226.65, -221.35, -48.97, -48.82, start + h + 0.32, 0.15, y - start - 0.32);
  for (const [x, h] of [
    [-226.65, start + 0.32],
    [-221.5, y],
  ])
    box(rail, x, x + 0.15, -48.97, -48.82, h + 3.1, 3.5);
  for (let i = 0; i < 23; i++) {
    const x = -221.62 + i * 0.71;
    quad(
      [0x905543, 0x875140, 0x925945][i % 3],
      [x, y + 0.019, -56.5],
      [x, y + 0.019, -41.3],
      [x + 0.71, y + 0.019, -41.3],
      [x + 0.71, y + 0.019, -56.5],
    );
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(col, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new T.Mesh(geometry, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
  mesh.name = "Science Center · west steps";
  mesh.position.set(east, 0, -north);
  mesh.rotation.y = theta;
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);

  const map = scienceLettering();
  if (map) {
    const material = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false });
    material.userData.sharedMap = true;
    const sign = new T.Mesh(new T.PlaneGeometry(9.05, 0.99), material);
    sign.name = "Science Center · west lettering";
    sign.rotation.y = -Math.PI / 2;
    sign.position.set(-205.69, y + 7.975, -44.4);
    mesh.add(sign);
  }
}
