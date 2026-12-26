// Harvard Plaza. Local X runs along Cambridge Street from west to east,
// Y toward the Science Center. All dimensions in feet. See walk/SCIENCE-PLAZA.md.
import * as T from "three";
import { drapeGeometry } from "../terrain.js";

import { deckPoint as plan, span as length } from "./underpass.mjs";

const origin = plan(0, 0),
  eastEnd = plan(length, 0);
const c = (eastEnd[0] - origin[0]) / length,
  s = (eastEnd[1] - origin[1]) / length;
const angle = Math.atan2(s, c);
export function plazaOwns(east, north) {
  const e = east - origin[0],
    n = north - origin[1];
  const x = e * c + n * s,
    y = n * c - e * s;
  // The mapped trunk at the recessed west end of the entrance would
  // intersect the Science Center overhang.
  const canopy = x > 207 && x < 236 && y > 91 && y < 119;
  return canopy || (x >= 0 && x <= length && y > -54 && y < 50);
}

function random(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}

// Precast planks laid perpendicular to the tunnel. A tighter running bond
// and a red tint distinguish the walk outside the Yard fence.
const textures = new Map();
export function pavers(kind) {
  if (textures.has(kind)) return textures.get(kind);
  const brick = kind === "brick",
    asphalt = kind === "asphalt";
  const rand = random(2013),
    n = 512,
    pixels = new Uint8ClampedArray(n * n * 4);
  const w = brick ? 16 : 32,
    h = brick ? 32 : 128;
  const values = Array.from({ length: (n / w) * (n / h) }, () => rand() * 17);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const a = Math.floor(i / w),
        b = (j + ((a % 2) * h) / 2) % n;
      const joint = i % w === 0 || b % h === 0;
      const value = values[a * (n / h) + Math.floor(b / h)] + (rand() - 0.5) * 24 - (joint ? 62 : 0);
      const k = (j * n + i) * 4;
      pixels[k] = (brick ? 146 : 193) + value;
      pixels[k + 1] = (brick ? 69 : 189) + value;
      pixels[k + 2] = (brick ? 49 : 177) + value;
      if (asphalt) {
        const grain = Math.floor(rand() * 29);
        pixels[k] = grain + 83;
        pixels[k + 1] = grain + 85;
        pixels[k + 2] = grain + 85;
      }
      if (kind === "granite") {
        const grain = 185 + Math.floor(rand() * 70);
        pixels[k] = pixels[k + 1] = pixels[k + 2] = grain;
      }
      pixels[k + 3] = 255;
    }
  }
  const map = new T.DataTexture(new Uint8Array(pixels.buffer), n, n);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.colorSpace = T.SRGBColorSpace;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.anisotropy = 4;
  map.needsUpdate = true;
  textures.set(kind, map);
  return map;
}

export function drawSciencePlaza(group, terrain) {
  const rand = random(1984),
    tau = Math.PI * 2;
  const h = (x, y) => terrain.elevationAt(...plan(x, y)) + 0.5;
  function pave(name, outline, kind = "concrete", height = 0.5) {
    const brick = kind === "brick";
    const pos = [],
      uv = [],
      span = brick ? 10 : 16;
    const points = outline.map(([x, y]) => {
      const [e, n] = plan(x, y);
      pos.push(e, height, -n);
      uv.push((brick ? y : x) / span, (brick ? x : y) / span);
      return new T.Vector2(x, y);
    });
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.setIndex(T.ShapeUtils.triangulateShape(points, []).flat());
    const mesh = new T.Mesh(
      drapeGeometry(g, terrain),
      new T.MeshLambertMaterial({
        map: pavers(kind),
        side: T.DoubleSide,
      }),
    );
    if (!mesh.geometry.attributes.normal) mesh.geometry.computeVertexNormals();
    mesh.name = name;
    mesh.material.userData.sharedMap = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  pave("Science Center Plaza", [
    [0, -39],
    [length, -39],
    [length, 38],
    [0, 38],
  ]);
  pave(
    "Science Center apron",
    [
      [0, 38],
      [452, 38],
      [452, 64],
      [426, 64],
      [359, 69],
      [349, 71],
      [340, 75],
      [332, 81],
      [326, 89],
      [323, 99],
      [324, 108],
      [329, 117],
      [337, 124],
      [420, 184],
      [424, 199],
      // Carry the walk past the columns and up to the recessed glazing.
      [408, 225],
      [206, 109],
      [214, 88],
      [201, 81],
      [0, 81],
    ],
    "asphalt",
  );
  // Inset aligned with the Science Center, whose facade crosses the
  // deck at an angle. Keep the brick and border just above the apron.
  const inset = [[236.16, 97.82], [262.95, 113.42], [268.99, 103.05], [242.2, 87.45]];
  pave("South entrance · border", inset, "concrete", 0.54);
  pave("South entrance · brick", [[237.7,97.55], [262.44,111.95], [267.51,103.23], [242.77,88.83]], "brick", 0.57);
  pave(
    "Yard brick walk",
    [
      [0, -54],
      [length, -54],
      [length, -39],
      [0, -39],
    ],
    "brick",
  );

  // Batch all the small furnishings by shape. Each has an independent
  // rigid footing, so a tabletop stays level even on a sloping plaza.
  const batches = new Map();
  function place(kind, x, y, z, width, height, depth, tint, yaw = 0, tilt = 0) {
    if (!batches.has(kind)) batches.set(kind, []);
    const [e, n] = plan(x, y);
    const rotation = new T.Quaternion().setFromEuler(new T.Euler(tilt, angle + yaw, 0, "YXZ"));
    const transform = new T.Matrix4().compose(
      new T.Vector3(e, z, -n),
      rotation,
      new T.Vector3(width, height, depth),
    );
    batches.get(kind).push([transform, tint]);
  }
  const box = (...args) => place("slats", ...args);
  const disk = (...args) => place("round", ...args);
  // Locations and lengths read from the landscape architect's events plan.
  const seats = [
    [12, -8, 21],
    [18, -20, 19],
    [79, -30, 12],
    [87, -34, 10],
    [99, -31, 12],
    [126, -27, 10],
    [136, -30, 13],
    [150, -32, 12],
    [180, -31, 12],
    [189, -31, 16],
    [199, -32, 11],
    [217, -28, 21],
    [226, -7, 24],
    [283, -8, 17],
    [291, -21, 21],
    [298, -22, 10],
    [308, -14, 19],
    [316, -3, 17],
    [327, -14, 12],
  ];
  for (const [x, y, len] of seats) {
    const count = Math.round(len / 0.32);
    for (let j = 0; j < count; j++) {
      const t = (j + 0.5) / count,
        v = y + (t - 0.5) * len;
      const u = x + 0.42 * Math.sin(t * tau + x);
      const rise = 0.77 * Math.max(0, Math.sin(t * tau - 1.5));
      const z = h(u, v),
        shade = [0xb58256, 0xd3ac79, 0xc69b69, 0xc79768][Math.floor(rand() * 4)];
      place("cedar", u, v, z + 0.88, 3.65 - 0.24 * Math.cos(t * tau), 1.39, len / count - 0.025, shade);
      if (rise > 0.04) box(u + 1.25, v, z + 1.55 + rise / 2, 1, rise, len / count - 0.025, shade);
    }
    // Segment the recessed support to meet the paving on a slope.
    const run = (len - 0.6) / 4;
    for (let k = 0; k < 4; k++) {
      const v = y + (k - 1.5) * run;
      box(x, v, h(x, v) + 0.03, 1.96, 0.62, run, 0x574941);
    }
  }

  const zinc = 0xb2b7b4;
  function cafe(x, y, umbrella) {
    const z = h(x, y);
    disk(x, y, z + 0.09, 1.5, 0.18, 1.5, 0x717981);
    disk(x, y, z + 1.25, 0.17, 2.5, 0.17, zinc);
    disk(x, y, z + 2.5, 3.1, 0.12, 3.1, 0xd3d6d1);
    if (umbrella) {
      disk(x, y, z + 5.4, 0.12, 6, 0.12, zinc);
      place("umbrella", x, y, z + 8, 10.6, 1.9, 10.6, 0x538581);
    }
    for (let j = 0; j < 3; j++) {
      const a = (j * tau) / 3 + x + rand() * 0.3;
      const p = (r, d = 0) => [x + r * Math.sin(a) + d * Math.cos(a), y - r * Math.cos(a) + d * Math.sin(a)];
      const d = 2.6 + rand() * 0.55;
      const base = h(...p(d));
      box(...p(d), base + 1.44, 1.55, 0.12, 1.52, zinc, a);
      for (const side of [-0.68, 0.68]) {
        for (const k of [-1, 1]) box(...p(d, side), base + 0.72, 0.065, 1.88, 0.065, zinc, a, k * 0.65);
        box(...p(d + 0.82, side), base + 2.16, 0.075, 1.58, 0.075, zinc, a, -0.12);
      }
      for (let i = 0; i < 5; i++)
        box(...p(d + 0.83 + i * 0.025), base + 2 + i * 0.22, 1.53, 0.11, 0.08, zinc, a);
    }
  }
  for (const [x, y, shade] of [
    [26, 10, 1],
    [39, 13, 1],
    [53, 9, 0],
    [34, -12, 0],
    [116, -13, 0],
    [153, -11, 1],
    [167, -14, 0],
    [200, -13, 0],
    [271, -15, 0],
    [301, 6, 1],
    [323, 10, 1],
    [342, 3, 0],
    [339, -17, 0],
    [363, -7, 0],
  ])
    cafe(x, y, shade);

  // Sumac beds. Leave both the crosswalk and the Science Center entries open.
  for (const [x, y, len] of [
    [10, 67, 17],
    [76, 69, 20],
    [127, 66, 14],
    [144, 66, 14],
    [193, 69, 20],
    [222, 70, 12],
  ]) {
    const z = h(x, y);
    box(x, y, z - 0.17, 7.2, 0.52, len, 0x665544);
    for (let i = 0; i < 20; i++) {
      const u = x + (rand() - 0.5) * 6,
        v = y + (rand() - 0.5) * (len - 1);
      place(
        "planting",
        u,
        v,
        h(u, v) + 0.52,
        1.2,
        1.1,
        1.6,
        rand() > 0.5 ? 0x819744 : 0x58692f,
        rand() * tau,
      );
    }
  }
  // Tanner Fountain. Seven loose rings of 159 partially buried granite
  // boulders, blending into the trees at the northeast edge.
  const fx = 310,
    fy = 89;
  wetPaving(group, terrain, fx, fy);
  mist(group, fx, fy, h, rand);
  for (const [r, count] of [
    [3, 5],
    [7, 11],
    [11.3, 16],
    [15.5, 23],
    [19.8, 28],
    [24, 35],
    [28.6, 41],
  ]) {
    for (let i = 0; i < count; i++) {
      const a = ((i + rand() * 0.3) * tau) / count + r;
      const radius = r + (rand() - 0.5) * 1.2;
      const x = fx + radius * Math.cos(a),
        y = fy + radius * Math.sin(a);
      const k = 0.8 + rand() * 0.38;
      const tone = [0xa1968c, 0x8c8177, 0x9e9a90, 0xb5a99a, 0x807d76][Math.floor(rand() * 5)];
      place(
        "granite",
        x,
        y,
        h(x, y) + 0.29,
        1.93 * k,
        1.36 * k,
        1.53 * k,
        r < 13 ? 0x565351 : tone,
        rand() * tau,
        rand() * 0.5,
      );
    }
  }

  for (const [name, items] of batches) {
    const shape =
      name === "granite"
        ? new T.IcosahedronGeometry(1, 1)
        : name === "planting"
          ? new T.DodecahedronGeometry(1, 0)
          : name === "umbrella"
            ? new T.ConeGeometry(0.5, 1, 8)
            : name === "round"
              ? new T.CylinderGeometry(0.5, 0.5, 1, 16)
              : new T.BoxGeometry();
    if (name === "cedar") {
      const pos = shape.attributes.position;
      for (let i = 0; i < pos.count; i++) if (pos.getY(i) < 0) pos.setX(i, pos.getX(i) * 0.67);
      shape.computeVertexNormals();
    }
    if (name === "granite") {
      const pos = shape.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i),
          y = pos.getY(i),
          z = pos.getZ(i);
        const size = 1 + Math.sin(3 * x - 7 * y + 5 * z) * 0.09;
        pos.setXYZ(i, x * size, Math.min(y, 0.85) * size, z * size);
      }
      shape.computeVertexNormals();
    }
    const material = new T.MeshLambertMaterial();
    if (name === "granite") {
      // Round the stone edges while preserving facets. The speckle is
      // procedural so there is no texture discontinuity between instances.
      const { normal, position: p } = shape.attributes;
      const a = new T.Vector3(),
        b = new T.Vector3();
      for (let i = 0; i < p.count; i++) {
        a.fromBufferAttribute(normal, i);
        b.fromBufferAttribute(p, i).normalize();
        a.lerp(b, 0.7).normalize();
        normal.setXYZ(i, a.x, a.y, a.z);
      }
      material.map = pavers("granite");
      material.userData.sharedMap = true;
    }
    const mesh = new T.InstancedMesh(shape, material, items.length);
    mesh.name = name === "granite" ? "Tanner Fountain" : "Science Center Plaza · " + name;
    mesh.castShadow = mesh.receiveShadow = true;
    items.forEach(([matrix, tint], i) => {
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, new T.Color(tint));
    });
    group.add(mesh);
  }
}

// Soft points keep the spray legible from all angles without an opaque
// surface. The footprint is static and depicts the fountain in summer.
function mist(group, x, y, h, rand) {
  const size = 32,
    pixels = new Uint8Array(size * size * 4);
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const r = Math.hypot(i - 15.5, j - 15.5) / 16;
      pixels.set([255, 255, 255, Math.round(255 * Math.max(0, 1 - r * r) ** 2)], 4 * (j * size + i));
    }
  }
  const map = new T.DataTexture(pixels, size, size);
  map.magFilter = T.LinearFilter;
  map.needsUpdate = true;
  for (const [count, width, opacity] of [
    [280, 5.8, 0.069],
    [1600, 0.105, 0.42],
  ]) {
    const pos = [];
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2,
        r = Math.sqrt(rand()) * 11;
      const u = x + r * Math.cos(a),
        v = y + r * Math.sin(a);
      const [e, n] = plan(u, v);
      pos.push(e, h(u, v) + 1.03 + rand() * (2.1 - r * 0.1), -n);
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    const material = new T.PointsMaterial({
      color: 0xbecbd0,
      map,
      size: width,
      transparent: true,
      opacity,
      depthWrite: false,
    });
    const spray = new T.Points(geometry, material);
    spray.name = "Tanner Fountain · mist";
    group.add(spray);
  }
}

// Darken only the ground reached by the jets. The draped disk follows
// the same grade as the paving around the center of the fountain.
function wetPaving(group, terrain, x, y) {
  const pos = [],
    colors = [],
    index = [];
  for (const r of [0, 11, 16]) {
    for (let j = 0; j < 24; j++) {
      const angle = (j * Math.PI) / 12;
      const [e, n] = plan(x + r * Math.cos(angle), y + r * Math.sin(angle));
      pos.push(e, 0.53, -n);
      colors.push(0.17, 0.23, 0.26, r === 16 ? 0 : 0.78);
      if (r === 0) continue;
      const a = pos.length / 3 - 1,
        b = j === 23 ? a - 23 : a + 1;
      index.push(a - 24, a, b);
      if (r === 16) index.push(a - 24, b, b - 24);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 4));
  g.setIndex(index);
  const mesh = new T.Mesh(
    drapeGeometry(g, terrain),
    new T.MeshLambertMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  if (!mesh.geometry.attributes.normal) mesh.geometry.computeVertexNormals();
  mesh.name = "Tanner Fountain · wet paving";
  mesh.receiveShadow = true;
  mesh.renderOrder = -1;
  group.add(mesh);
}
