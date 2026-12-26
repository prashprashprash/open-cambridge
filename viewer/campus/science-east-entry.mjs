// Oxford Street. Coordinates in the Science Center frame, in survey feet.
// The footpath turns into an 8 ft recess between the two wings. The raised
// walk continues south, while steps descend north toward the crosswalk.
import * as T from "three";
import { drapeGeometry } from "../terrain.js";
import { pavers } from "./science-plaza.mjs";
import { scienceLettering } from "./science-doors.mjs";

const angle = 1.844187689 - Math.PI / 2,
  c = Math.cos(angle),
  s = Math.sin(angle);
function local(e, n) {
  const x = e + 1268.529,
    y = n + 582.2708;
  return [c * x + s * y, s * x - c * y];
}
function street(terrain, x, z) {
  return terrain.elevationAt(-1268.529 + c * x + s * z, -582.2708 + s * x - c * z);
}
const rise = (graded) => (graded ? 0.15 : 3.55);
const metal = 0xc9d0ce,
  dark = 0x303a40;
export function drawEastEntry({ wall, block, face, graded }) {
  const floor = rise(graded);
  // Translucent channels between the narrower openable window strips.
  // Leers Weinzapfel exterior photograph from the Kirkland crossing.
  const facade = wall(202, 58.98, 202, -39);
  const pitch = facade.w / 15;
  for (let i = 0; i < 4; i++) {
    const y = i ? i * 14.95 : -5,
      top = (i + 1) * 14.95;
    for (let j = 0; j < 15; j++) {
      const a = pitch * j,
        b = a + pitch;
      const slot = i === 3 ? j % 4 !== 1 : [0, 3, 5, 8, 11, 14].includes(j);
      const glass = i ? 0x335667 : 0x274849;
      const channel = i ? 0x91bbc1 : 0x44807c;
      facade.panel(a, b, y, top, 0.06, channel);
      for (let k = 0; k < 6; k++) {
        const x = a + (k * pitch) / 6;
        if (!slot || k < 2 || k > 3) facade.panel(x, x + 0.095, y, top, 0.1, i ? 0x6997a0 : 0x365e60);
      }
      if (slot) {
        const l = a + pitch / 3,
          r = b - pitch / 3;
        facade.panel(l, r, y, top, 0.12, glass);
        for (const x of [l, r]) facade.panel(x - 0.06, x + 0.06, y, top, 0.17, metal);
        for (const h of [top - 9.8, top - 5]) facade.panel(l, r, h, h + 0.13, 0.18, metal);
      }
    }
    facade.slab(0, facade.w, top - 0.45, top, 0, 0.38, metal);
  }
  // The glazed corner of the lab has a thin red stripe above the canopy.
  const corner = wall(202, -47, 202, -55);
  for (let i = 1; i < 5; i++) {
    const h = 14 * i;
    corner.panel(0, 8, h, h + 12.35, 0.3, i % 2 ? 0x364350 : 0x425566);
    corner.panel(0, 8, h + 2.9, h + 3.18, 0.31, 0xa22a34);
    for (const x of [0, 4, 8]) corner.panel(x, x + 0.14, h, h + 12.35, 0.33, metal);
  }
  const door = wall(194, -39, 194, -47);
  // The slot was previously open to the sky all the way to the courtyard.
  door.slab(0, 8, -5, 59.8, -8, 0, dark);
  for (let i = 1; i < 4; i++) {
    const h = i * 14.95;
    door.glass(h, h + 14.5, 3);
    door.slab(0, 8, h + 14.5, h + 14.95, 0, 0.35, metal);
  }
  door.panel(0, 8, floor, floor + 10.8, 0.08, 0x1c3037);
  for (const x of [0, 0.78, 4, 7.22, 8]) {
    door.slab(x - 0.09, x + 0.09, floor, floor + 10.8, 0.1, 0.35, metal);
  }
  door.slab(0, 8, floor + 7.6, floor + 7.94, 0.1, 0.35, metal);
  for (const a of [0.9, 4.13]) {
    door.panel(a, a + 2.98, floor, floor + 7.6, 0.18, 0x788383);
    door.panel(a + 0.14, a + 2.84, floor + 0.68, floor + 7.42, 0.21, 0x2f4043);
    door.panel(a, a + 2.98, floor + 3.26, floor + 3.42, 0.25, metal);
    const x = a < 4 ? 3.55 : 4.45;
    door.slab(x - 0.055, x + 0.055, floor + 2.32, floor + 4.11, 0.22, 0.62, 0xf2f1ec);
  }
  // Continuous low canopy across the raised walk, with a recessed dark soffit.
  const h = floor + 10.8;
  block(194, 214.8, -47, -39, h, h + 0.76, metal);
  block(202, 214.8, -57, -47, h, h + 0.76, metal);
  block(202, 214.8, -39, -9, h, h + 0.76, metal);
  block(202.05, 214.6, -56.8, -9.2, h - 0.1, h, 0x474a49);
  for (const z of [-53, -45, -37, -29, -21, -13]) {
    const y = h - 0.15;
    face(0xffe9be, [210, y, z], [210.55, y, z], [210.55, y, z + 0.55], [210, y, z + 0.55]);
  }
}

export function eastOwns(e, n) {
  const [x, z] = local(e, n);
  return x > 200 && x < 220 && z > -69 && z < 0;
}
export function eastReplacedRun(id, kind) {
  return (kind === "RETWALL" && id === 9) || (kind === "FENCE" && (id === 9445 || id === 10067));
}
const bottom = -67.3,
  landing = -59.2,
  ramp = -38.4,
  end = 58.8;
const count = 7,
  step = (landing - bottom) / count;
const edge = (z) => 208.6 + (z - ramp) * 0.08;
function stair(terrain, level, j) {
  const start = street(terrain, 210.35, bottom) + 0.47;
  return start + ((level - start) * j) / count;
}
function slope(terrain, level, z) {
  const finish = street(terrain, 207, end) + 0.52;
  return level + ((finish - level) * (z - ramp)) / (end - ramp);
}
export function eastApproachLevel(terrain, east, north, base) {
  const [x, z] = local(east, north);
  if (x < 194 || x > 218.7 || z < bottom || z > end) return null;
  const level = base + rise(terrain.enabled);
  if (x < 202) return z > -47.1 && z < -38.9 ? level : null;
  if (z < landing) return stair(terrain, level, Math.ceil((z - bottom) / step));
  if (z <= ramp) return level;
  return x <= edge(z) ? slope(terrain, level, z) : null;
}

export function drawEastApproach(group, terrain, base) {
  const level = base + rise(terrain.enabled);
  const positions = [],
    colors = [],
    indices = [];
  function quad(tint, a, b, d, e) {
    const i = positions.length / 3;
    const color = new T.Color(tint);
    for (const point of [a, b, d, e]) {
      positions.push(...point);
      colors.push(color.r, color.g, color.b);
    }
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  // One piece of paving with closed edges. End heights follow the same
  // profile as the camera so the door sill, top step and ramp coincide.
  const stone = 0xc3beb3,
    concrete = 0xada596;
  function tread(x, X, z, Z, y, Y, color = stone, widthEnd = X) {
    const a = [x, y, z],
      b = [X, y, z],
      d = [widthEnd, Y, Z],
      e = [x, Y, Z];
    quad(color, a, e, d, b);
    const foot = ([u, h, v]) => [u, Math.min(h, street(terrain, u, v)) - 0.1, v];
    for (const [p, q] of [
      [a, b],
      [b, d],
      [d, e],
      [e, a],
    ])
      quad(concrete, p, q, foot(q), foot(p));
  }
  tread(194, 202, -47, -39, level, level, 0x75746a);
  tread(202, 218.7, landing, ramp, level, level);
  for (let i = 0; i < count; i++) {
    const z = bottom + i * step,
      h = stair(terrain, level, i + 1);
    tread(202, 218.7, z, z + step, h, h, 0xcfcabd);
    quad(
      0x827f7a,
      [202, h + 0.015, z],
      [218.7, h + 0.015, z],
      [218.7, h + 0.015, z + 0.09],
      [202, h + 0.015, z + 0.09],
    );
  }
  for (let i = 0; i < 16; i++) {
    const z = ramp + ((end - ramp) * i) / 16,
      Z = ramp + ((end - ramp) * (i + 1)) / 16;
    const y = slope(terrain, level, z),
      Y = slope(terrain, level, Z);
    tread(202, edge(z), z, Z, y, Y, i % 2 ? 0xc6bfb4 : 0xbfb8ab, edge(Z));
    if (Z < end)
      quad(
        0x878274,
        [202, Y + 0.02, Z],
        [edge(Z), Y + 0.02, Z],
        [edge(Z), Y + 0.02, Z + 0.05],
        [202, Y + 0.02, Z + 0.05],
      );
  }
  function rail(a, b, radius, tint = metal) {
    const A = new T.Vector3(...a),
      B = new T.Vector3(...b);
    const direction = B.clone().sub(A).normalize();
    const side = Math.abs(direction.x) < 0.99 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 0, 1);
    const up = direction.cross(side).normalize();
    const p = (v, i) =>
      v
        .clone()
        .addScaledVector(side, radius * (i < 2 ? 1 : -1))
        .addScaledVector(up, radius * (i === 1 || i === 2 ? 1 : -1))
        .toArray();
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      quad(tint, p(A, i), p(B, i), p(B, j), p(A, j));
    }
  }
  for (const x of [202.42, 210.35]) {
    const top = [x, level + 3, landing],
      low = [x, stair(terrain, level, 0) + 3, bottom];
    rail(top, low, 0.075);
    for (const [a, h, z] of [top, low]) {
      const v = z + (z === landing ? 1.1 : -1.1);
      rail([a, h, z], [a, h, v], 0.075);
      rail([a, h, v], [a, h - 3.5, v], 0.065);
    }
  }
  // Mesh guard above the retaining wall and down the open stair edge.
  function guard(a, b, n) {
    const at = (t, h) => a.map((v, i) => v + (b[i] - v) * t + (i === 1 ? h : 0));
    for (const h of [0.36, 3.4]) rail(at(0, h), at(1, h), 0.075);
    for (const h of [1.1, 1.86, 2.62]) rail(at(0, h), at(1, h), 0.016, 0x757d7e);
    for (let i = 0; i <= n; i++) rail(at(i / n, -0.02), at(i / n, 3.4), 0.065);
    for (let i = 1; i < 8 * n; i++) {
      if (i % 8) rail(at(i / (8 * n), 0.36), at(i / (8 * n), 3.4), 0.019, 0x757d7e);
    }
  }
  guard([218.39, stair(terrain, level, 0), bottom], [218.39, level, landing], 2);
  guard([218.39, level, landing], [218.39, level, ramp], 5);
  guard([218.39, level, ramp - 0.2], [208.48, level, ramp - 0.2], 2);
  guard([208.48, level, ramp], [edge(25) - 0.12, slope(terrain, level, 25), 25], 14);
  // Capped cheek against the outer edge of the steps.
  const low = stair(terrain, level, 0),
    cap = 0.53;
  for (const x of [218.12, 218.73])
    quad(
      concrete,
      [x, low - 0.05, bottom],
      [x, level - 0.05, landing],
      [x, level + cap, landing],
      [x, low + cap, bottom],
    );
  quad(
    stone,
    [218.12, low + cap, bottom],
    [218.73, low + cap, bottom],
    [218.73, level + cap, landing],
    [218.12, level + cap, landing],
  );
  for (const [z, h] of [
    [bottom, low],
    [landing, level],
  ])
    quad(concrete, [218.12, h - 0.05, z], [218.73, h - 0.05, z], [218.73, h + cap, z], [218.12, h + cap, z]);
  for (const z of [-54, -49, -44])
    quad(
      0x928a80,
      [218.72, level - 4, z],
      [218.72, level - 4, z + 0.03],
      [218.72, level, z + 0.03],
      [218.72, level, z],
    );
  // The landscape architect shows a long cantilevered bench facing
  // Oxford Street. Seat it above the lower brick walk, below the lettering.
  const bench = street(terrain, 219, -49) + 0.46 + 1.45;
  quad(stone, [218.7, bench, -56], [218.7, bench, -42], [220.27, bench, -42], [220.27, bench, -56]);
  quad(
    concrete,
    [220.27, bench, -56],
    [220.27, bench, -42],
    [220.27, bench - 0.34, -42],
    [220.27, bench - 0.34, -56],
  );
  for (const z of [-56, -42]) {
    quad(
      concrete,
      [218.7, bench, z],
      [220.27, bench, z],
      [220.27, bench - 0.34, z],
      [218.7, bench - 0.34, z],
    );
  }
  for (const z of [-54, -49, -44]) {
    quad(
      0x877f72,
      [218.7, bench - 0.34, z],
      [219.83, bench - 0.34, z],
      [218.7, bench - 1.04, z],
      [218.7, bench - 1.04, z + 0.09],
    );
  }
  const mesh = new T.BufferGeometry();
  mesh.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  mesh.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  mesh.setIndex(indices);
  mesh.computeVertexNormals();
  const approach = new T.Mesh(mesh, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
  approach.rotation.y = angle;
  approach.position.set(-1268.529, 0, 582.2708);
  approach.name = "Science Center · Oxford Street stair and ramp";
  approach.castShadow = approach.receiveShadow = true;
  const sign = scienceLettering();
  if (sign) {
    const material = new T.MeshLambertMaterial({
      map: sign,
      color: 0x736b60,
      transparent: true,
      depthWrite: false,
    });
    material.userData.sharedMap = true;
    const letters = new T.Mesh(new T.PlaneGeometry(12.6, 0.89), material);
    letters.position.set(218.74, level - 0.85, -49);
    letters.rotation.y = Math.PI / 2;
    letters.name = "Oxford Street retaining wall · lettering";
    approach.add(letters);
  }
  group.add(approach);
  // The mapped sidewalk stops at the crosswalk. Carry the brick walk to
  // the foot of the stairs and along the curb to the south footpath.
  const outline = [
    [202, bottom],
    [202, -77],
    [224.4, -77],
    [224.2, -67.5],
    [232.4, -62.3],
    [242.3, -51.4],
    [242.9, 27.8],
    [242.6, 95.2],
    [234, 98.5],
    [233.2, -28],
    [219, -38.4],
    [218.6, -38.4],
    [218.6, bottom],
  ];
  const g = new T.BufferGeometry();
  const world = outline.flatMap(([x, z]) => [-1268.529 + c * x + s * z, 0.46, 582.2708 - s * x + c * z]);
  g.setAttribute("position", new T.Float32BufferAttribute(world, 3));
  g.setAttribute(
    "uv",
    new T.Float32BufferAttribute(
      outline.flat().map((v) => v / 10),
      2,
    ),
  );
  g.setIndex(
    T.ShapeUtils.triangulateShape(
      outline.map(([x, z]) => new T.Vector2(x, z)),
      [],
    ).flat(),
  );
  g.computeVertexNormals();
  const pavement = new T.Mesh(
    drapeGeometry(g, terrain),
    new T.MeshLambertMaterial({ map: pavers("brick"), side: T.DoubleSide }),
  );
  pavement.name = "Oxford Street · pavement below east stairs";
  pavement.material.userData.sharedMap = true;
  pavement.receiveShadow = true;
  group.add(pavement);
}
