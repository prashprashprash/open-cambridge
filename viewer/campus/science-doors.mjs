// South elevation from Chad Davis's April 2025 photograph. Dimensions in
// feet, scaled from the four transom panes. See walk/SCIENCE-CENTER.md.
import * as T from "three";

const bronze = 0x27232a,
  trim = 0x584c49,
  metal = 0xb1aea4;
let sign;

export function scienceLettering() {
  if (typeof document === "undefined") return;
  if (!sign) {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 112;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#f9f9f7";
    ctx.font = "bold 92px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SCIENCE  CENTER", 512, 90, 1012);
    sign = new T.CanvasTexture(canvas);
    sign.colorSpace = T.SRGBColorSpace;
    sign.anisotropy = 4;
  }
  return sign;
}

export function entranceSign() {
  if (!scienceLettering()) return;
  const front = new T.PlaneGeometry(9.9, 1.08);
  front.translate(2.7, 0, 123.56);
  const material = new T.MeshBasicMaterial({ map: sign, transparent: true, depthWrite: false });
  material.userData.sharedMap = true;
  const mesh = new T.Mesh(front, material);
  mesh.name = "Science Center · south lettering";
  return mesh;
}

// Two panes in each swinging leaf. Keep the kick plate, push rail and
// lever separate so they read edge-on when walking past the entrance.
function swing(W, u, floor, width, hinge, pane) {
  const v = u + width,
    y = floor,
    top = y + 7.6;
  const bar = (a, b, h, t) => W.slab(a, b, y + h, y + t, -0.07, 0.12, bronze);
  bar(u, u + 0.27, 0, 7.6);
  bar(v - 0.27, v, 0, 7.6);
  for (const [h, t] of [
    [0, 0.72],
    [3.16, 3.73],
    [7.02, 7.6],
  ])
    bar(u + 0.27, v - 0.27, h, t);
  pane(
    W.at(u + 0.27, y + 0.68),
    W.at(v - 0.27, y + 0.68),
    W.at(v - 0.27, top - 0.5),
    W.at(u + 0.27, top - 0.5),
  );
  const pull = hinge === 1 ? u + 0.16 : v - 0.16;
  W.slab(pull - 0.065, pull + 0.065, y + 2.68, y + 3.92, 0.14, 0.32, trim);
  W.slab(pull - 0.055, pull + 0.055, y + 3.06, y + 3.22, 0.12, 0.53, metal);
  W.slab(pull - 0.42 + hinge * 0.35, pull + 0.42 + hinge * 0.35, y + 3.06, y + 3.18, 0.43, 0.54, trim);
  for (const h of [0.9, 3.9, 6.8]) {
    const edge = hinge === 1 ? v : u;
    W.panel(edge - 0.04, edge + 0.04, y + h, y + h + 0.28, 0.14, metal);
  }
}

export function drawDoors({ wall, block, face, pane, graded }) {
  const floor = graded ? -1.09 : 0.18;
  const top = floor + 7.6,
    header = top + 1.4;
  const W = wall(0, 123, 1, 123);
  const lite = (a, b, y, t) => pane(W.at(a, y), W.at(b, y), W.at(b, t), W.at(a, t));
  // Back wall, floor, ribs and light strips visible through the transom.
  block(-9.8, 20, 110, 122.95, floor - 0.6, floor, 0x756b61, 0x7f776c);
  for (const x of [-9.7, 19.8]) block(x, x + 0.16, 110, 123, floor, 15, 0x554e47);
  for (let i = 0; i < 7; i++) {
    const x = -9.5 + i * 4.2;
    W.panel(x, x + 4.1, floor, 14.98, -12.8, i % 3 ? 0x26363e : 0x534a42);
    W.panel(x, x + 4.1, top, top + 0.16, -12.7, metal);
    W.panel(x + 0.18, x + 3.87, top - 0.94, top - 0.75, -12.6, 0xffda91);
  }
  for (const z of [112, 117, 121]) {
    block(-9, 19, z, z + 0.4, 13.87, 14.9, 0x8d867c);
    block(-8, 17, z + 0.09, z + 0.32, 13.77, 13.88, 0xffedbd);
  }
  for (const [a, b] of [
    [-9.8, -8.75],
    [14.1, 15.25],
  ]) {
    block(a, b, 121.9, 123.9, -4, 15, 0xb9ad9b);
    block(a, b, 114, 129.72, 13.53, 14.98, 0xbbae9d);
  }
  W.slab(-8.8, 14.1, top, header, -0.3, 0.5, 0x524649);
  W.slab(15.25, 20, top, header, -0.3, 0.5, 0x524649);
  for (const [a, b] of [
    [-8.75, 14.1],
    [15.25, 20],
  ]) {
    lite(a, b, header, 15);
    W.slab(a, b, 14.76, 15, -0.1, 0.1, bronze);
    W.slab(a, b, top - 0.16, top, -0.17, 0.26, bronze);
  }
  for (let i = 0; i <= 4; i++) {
    const u = -8.75 + (i * 22.85) / 4;
    W.slab(u - 0.072, u + 0.072, header, 14.8, -0.12, 0.14, bronze);
  }

  // The entry mat stops at the glazing. Bring a shallow stone sill down
  // to the sloping brick walk so that the leaves meet the ground.
  W.slab(-8.75, 20, -3.5, floor + 0.03, -0.2, 0.78, 0x8e8276);
  for (const x of [-8.7, -1.2, 6.65, 14]) {
    block(x, x + 0.21, 110.3, 116.25, floor, 14.74, 0x585152);
  }
  for (const x of [-7.9, 0, 8.3, 15.4]) {
    W.slab(x, x + 0.18, floor, top, -10, -9.62, trim);
    W.slab(x, x + 3.4, floor + 2.7, floor + 2.9, -10, -9.68, metal);
    W.panel(x + 0.24, x + 3.4, floor + 0.22, floor + 2.65, -10, 0x393131);
    W.panel(x + 0.24, x + 3.4, floor + 3.27, floor + 6.8, -10, 0x111d21);
  }
  // Fixed curved drum segments with openings toward the plaza and lobby,
  // and four glazed wings each. The revolving leaves are shown at rest.
  for (const [x, angle] of [
    [-4.86, 0.34],
    [2.9, 1.02],
  ]) {
    const z = 120.25;
    const p = (a, h, r = 3.74) => [x + r * Math.cos(a), floor + h, z + r * Math.sin(a)];
    for (const side of [0, Math.PI]) {
      for (let i = 0; i < 10; i++) {
        const a = side - 0.8 + i * 0.16,
          b = a + 0.16;
        pane(p(a, 0.09), p(b, 0.09), p(b, 7.56), p(a, 7.56));
        for (const y of [0, 7.42]) face(bronze, p(a, y), p(b, y), p(b, y + 0.16), p(a, y + 0.16));
      }
      for (const a of [side - 0.8, side + 0.8]) {
        const [u, , d] = p(a, 0);
        block(u - 0.08, u + 0.08, d - 0.08, d + 0.08, floor, top, bronze);
      }
    }
    block(x - 0.12, x + 0.12, z - 0.12, z + 0.12, floor, top, trim);
    for (let i = 0; i < 4; i++) {
      const a = angle + (i * Math.PI) / 2;
      const [u, , d] = p(a, 0, 3.58);
      const R = wall(x, z, u, d);
      pane(R.at(0, floor + 0.2), R.at(3.58, floor + 0.2), R.at(3.58, top - 0.2), R.at(0, top - 0.2));
      R.slab(3.42, 3.61, floor, top, -0.06, 0.06, bronze);
      for (const [y, t] of [
        [0, 0.25],
        [3.13, 3.26],
        [7.3, 7.59],
      ])
        R.slab(0, 3.49, floor + y, floor + t, -0.07, 0.07, y === 3.13 ? metal : bronze);
    }
  }
  for (const [a, b] of [
    [-8.75, -7.45],
    [-2.25, 0.3],
    [5.5, 7.5],
    [15.25, 16.5],
  ]) {
    lite(a, b, floor, top);
    for (const u of [a, b]) W.slab(u - 0.08, u + 0.08, floor, top, -0.06, 0.1, bronze);
  }
  swing(W, 7.5, floor, 3.3, -1, pane);
  swing(W, 10.8, floor, 3.3, 1, pane);
  swing(W, 16.5, floor, 3.5, 1, pane);
  // Push plate on the concrete post and an exposed, three-panel aggregate return.
  W.slab(14.36, 14.98, floor + 3, floor + 3.59, 0.88, 1.04, trim);
  W.panel(14.46, 14.88, floor + 3.06, floor + 3.54, 1.06, metal);
  for (let i = 0; i < 3; i++)
    block(19.96 + i * 3.3, 23.23 + i * 3.3, 114, 125.4, -5, 15, [0x645450, 0x61514e, 0x6a5954][i]);
  // Concrete soffit joints and recessed lights.
  for (let i = 0; i < 25; i++) {
    const x = -8.72 + 2.86 * i;
    face(0x736b65, [x, 14.96, 123], [x + 0.05, 14.96, 123], [x + 0.05, 14.96, 129.8], [x, 14.96, 129.8]);
  }
  for (let x = -7.3; x < 39; x += 5.72) {
    const p = (i) => [
      x + 0.39 * Math.cos((i * Math.PI) / 6),
      14.93,
      128.33 + 0.39 * Math.sin((i * Math.PI) / 6),
    ];
    for (let i = 0; i < 12; i++) face(0xffedbe, [x, 14.93, 128.33], p(i), p(i + 1));
  }

  // The short egg-crate sunshades cast a fine grid across the first two
  // rows of library windows over the entry. Thin blades meet the fin edges.
  for (const y of [29.35, 44.05]) {
    for (let i = 0; i < 9; i++) {
      const start = -9.8 + (i * 56.1) / 9;
      const stop = start + 56.1 / 9;
      for (let k = 1; k < 13; k++) {
        const x = start + ((stop - start) * k) / 13;
        face(
          0xf8f7ef,
          [x, y - 0.27, 129.98],
          [x, y - 0.27, 132.05],
          [x, y + 0.03, 132.05],
          [x, y + 0.03, 129.98],
        );
      }
      for (let k = 1; k <= 5; k++) {
        const z = 129.84 + k * 0.44;
        face(0xf4f5f2, [start, y - 0.27, z], [stop, y - 0.27, z], [stop, y + 0.03, z], [start, y + 0.03, z]);
      }
    }
  }
  // Small north vestibule shown between the two laboratory piers on the
  // Harvard plan. The frame pattern and hardware are illustrative.
  const N = wall(7.3, -115, 6.3, -115);
  const level = graded ? 0.55 : 0.12;
  N.slab(-7.1, 7.1, level + 10.4, level + 11.15, -6.85, 1.38, metal);
  N.slab(-7.1, 7.1, -4, level + 0.03, -6.8, 0.72, 0x736961);
  for (const u of [-7.1, 6.85]) N.slab(u, u + 0.25, level, level + 10.4, -6.79, 0.14, trim);
  N.slab(-7, 7, level + 7.6, level + 7.95, -0.19, 0.2, bronze);
  for (const u of [-3.35, 3.35]) N.slab(u - 0.1, u + 0.1, level, level + 10.4, -0.15, 0.12, bronze);
  for (const [a, b, y] of [
    [-7, -3.3, 0],
    [3.3, 7, 0],
    [-3.3, 3.3, 7.95],
  ])
    pane(N.at(a, level + y), N.at(b, level + y), N.at(b, level + 10.4), N.at(a, level + 10.4));
  swing(N, -3.3, level, 3.3, -1, pane);
  swing(N, 0, level, 3.3, 1, pane);
}
