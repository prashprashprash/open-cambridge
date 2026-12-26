// Memorial Hall, 45 Quincy Street. Sources and drawing limits in walk/MEMORIAL-HALL.md.
// Local feet, +x towards Sanders Theatre, +z towards Cambridge Street. Origin
// at the center of the tower, aligned with the E-3 mesh's long roof ridge.
import * as T from "three";
import { drawSteps, drawEastSteps, ridgeAngle, tower } from "./hall-stairs.mjs";
import { drawEscape } from "./sanders.mjs";
import { hallMaterial } from "./hall-materials.mjs";

export const hallRow = 8306;
export const isMemorialHall = (b) => b?.[4] === hallRow && b[0] === "266-20" && b[2] === "BLDG";
const sides = [-1, 1],
  pi = Math.PI;
const buff = 0xcda77b,
  pale = 0xe1c397,
  sandstone = 0xb28664,
  brown = 0x68352c,
  black = 0x29232a,
  iron = 0x312f34,
  shadow = 0x352126,
  copper = 0x8c5740;
const white = 0xffffff;

// One buffer per finish. Coordinates in a facade frame are measured to
// the right, up and out from the wall. All four elevations use the same tools.
function drawHall() {
  const batches = new Map(),
    colors = new Map();
  let point = (x, y, z) => [x, y, z];
  function wall(x, z, angle, draw) {
    const previous = point,
      c = Math.cos(angle),
      s = Math.sin(angle);
    point = (u, h, d) => previous(x + u * c + d * s, h, z - u * s + d * c);
    draw();
    point = previous;
  }
  function surface(key, color, vertices, uv) {
    if (!batches.has(key)) batches.set(key, { pos: [], col: [], uv: [], index: [] });
    const batch = batches.get(key),
      start = batch.pos.length / 3;
    if (!colors.has(color)) colors.set(color, new T.Color(color));
    const tint = colors.get(color);
    for (const [x, y, z] of vertices) {
      const p = point(x, y, z);
      batch.pos.push(...p);
      batch.col.push(tint.r, tint.g, tint.b);
      if (!uv) batch.uv.push((p[0] + p[2]) / 11, y / 11);
    }
    if (uv) batch.uv.push(...uv);
    batch.index.push(start, start + 1, start + 2);
    if (vertices.length === 4) batch.index.push(start, start + 2, start + 3);
  }
  function panel(x, y, z, w, h, color, key = "trim", repeat = 1) {
    const a = x - w / 2,
      b = x + w / 2;
    surface(
      key,
      color,
      [
        [a, y, z],
        [b, y, z],
        [b, y + h, z],
        [a, y + h, z],
      ],
      key === "brick" ? null : [0, 0, 1, 0, 1, repeat, 0, repeat],
    );
  }
  function box(x, y, z, w, h, d, color, key = "trim", back = true) {
    const l = x - w / 2,
      r = x + w / 2,
      b = z - d / 2,
      f = z + d / 2,
      t = y + h;
    panel(x, y, f, w, h, color, key);
    if (back)
      surface(key, color, [
        [r, y, b],
        [l, y, b],
        [l, t, b],
        [r, t, b],
      ]);
    surface(key, color, [
      [l, y, b],
      [l, y, f],
      [l, t, f],
      [l, t, b],
    ]);
    surface(key, color, [
      [r, y, f],
      [r, y, b],
      [r, t, b],
      [r, t, f],
    ]);
    surface(key, color, [
      [l, t, f],
      [r, t, f],
      [r, t, b],
      [l, t, b],
    ]);
    surface(key, color, [
      [l, y, b],
      [r, y, b],
      [r, y, f],
      [l, y, f],
    ]);
  }
  function masonry(x, y, z, w, h, d) {
    box(x, y, z, w, h, d, white, "brick");
  }
  function bar(x, y, X, Y, z, width, color) {
    const a = Math.atan2(Y - y, X - x),
      u = (-Math.sin(a) * width) / 2,
      v = (Math.cos(a) * width) / 2;
    surface("trim", color, [
      [x - u, y - v, z],
      [X - u, Y - v, z],
      [X + u, Y + v, z],
      [x + u, y + v, z],
    ]);
  }
  function ring(x, y, z, r, thick, color, count = 24) {
    for (let i = 0; i < count; i++) {
      const a = (i * 2 * pi) / count,
        b = ((i + 1) * 2 * pi) / count;
      const p = (t, k) => [x + k * Math.cos(t), y + k * Math.sin(t), z];
      const arc = [p(a, r), p(b, r), p(b, Math.max(0, r - thick))];
      if (thick < r) arc.push(p(a, r - thick));
      surface("trim", color, arc);
    }
  }
  // The two halves of each arch meet in a cusp. Reveal and stone surround
  // stand proud of the glazing, which stays slightly ahead of the backing wall.
  function arch(x, y, z, w, h, edge, frame = buff, glass = true) {
    const r = w / 2,
      rise = Math.min(w * 0.72, h * 0.57),
      spring = y + h - rise,
      steps = w > 8 ? 12 : 5;
    const pane = glass ? "glass" : "trim",
      color = glass ? white : 0x19151b;
    panel(x, y, z, w, spring - y, color, pane, Math.max(1, h / w));
    for (const sign of sides) {
      const jamb = x + sign * r;
      box(jamb + (sign * edge) / 2, y, z, w * 0.005 + edge, spring - y, 0.36, frame);
      const curve = (i, d) => {
        const a = (i * pi) / (3 * steps);
        return [
          x + sign * ((2 * r + d) * Math.cos(a) - r),
          spring + ((rise + d) * Math.sin(a)) / Math.sin(pi / 3),
          z,
        ];
      };
      for (let i = 0; i < steps; i++) {
        const a = curve(i, 0),
          b = curve(i + 1, 0),
          c = curve(i + 1, edge),
          d = curve(i, edge);
        const uv = (p) => [(p[0] - x) / w + 0.5, (p[1] - spring) / w];
        surface(pane, color, [[x, spring, z], a, b], [0.5, 0, ...uv(a), ...uv(b)]);
        surface(
          "trim",
          frame,
          [a, b, c, d].map(([u, v]) => [u, v, z + 0.18]),
        );
      }
    }
    surface("trim", frame, [
      [x - edge / 2, y + h + edge, z + 0.18],
      [x, y + h, z + 0.18],
      [x + edge / 2, y + h + edge, z + 0.18],
    ]);
    box(x, y - 0.26, z, w + 2 * edge + 0.48, 0.36, 0.82, frame);
  }
  function sash(x, y, z, w, h) {
    panel(x, y, z, w, h, shadow);
    for (const s of sides) {
      box(x + s * (w / 2 - 0.08), y, z + 0.14, 0.18, h, 0.35, brown);
      for (const t of sides)
        panel(
          x + s * w * 0.218,
          y + h * (0.28 + 0.235 * t),
          z + 0.045,
          w * 0.405,
          h * 0.448,
          s === t ? 0x27303c : 0x303743,
        );
    }
    box(x, y - 0.29, z + 0.16, w + 0.5, 0.34, 0.6, sandstone);
    panel(x, y + h - 0.32, z + 0.13, w, 0.34, shadow);
  }
  function peaked(x, y, z, w, h, tint = buff) {
    for (const sign of sides) bar(x + (sign * w) / 2, y, x, y + h, z, 0.46, tint);
  }
  function finial(x, y, z, h) {
    box(x, y, z, 0.23, h, 0.23, iron);
    box(x, y + h * 0.7, z, 1.42, 0.16, 0.33, iron);
    box(x, y + h * 0.35, z, 0.64, 0.55, 0.64, copper);
    box(x, y + h - 0.45, z, 0.42, 0.45, 0.42, buff);
  }
  function teeth(x, y, z, w, count) {
    panel(x, y - 0.5, z, w, 0.72, shadow);
    // The dentils meet the wall. Omit the buried back faces.
    for (let i = 0; i < count; i++)
      box(
        x + w * ((i + 0.5) / count - 0.5),
        y - 0.64,
        z + 0.13,
        (w / count) * 0.56,
        0.76,
        0.4,
        sandstone,
        "trim",
        false,
      );
  }
  function band(x, y, z, w) {
    panel(x, y - 0.38, z, w, 0.45, brown);
    box(x, y, z, w, 0.59, 0.66, buff);
    panel(x, y + 0.58, z, w, 0.18, pale);
  }
  function gable(x, y, z, w, h) {
    surface("brick", white, [
      [x - w / 2, y, z],
      [x + w / 2, y, z],
      [x, y + h, z],
    ]);
    peaked(x, y, z + 0.08, w, h);
    peaked(x, y - 0.8, z + 0.1, w - 0.8, h - 0.45, brown);
  }
  function slope(a, b, c, d, key, repeat) {
    surface(key, white, [a, b, c, d], [0, 0, repeat, 0, repeat, 1, 0, 1]);
  }
  function pitched(x, z, w, d, y, h, key) {
    for (const sign of sides) {
      const a = x - (sign * w) / 2,
        b = x + (sign * w) / 2;
      slope(
        [a, y, z + (sign * d) / 2],
        [b, y, z + (sign * d) / 2],
        [b, y + h, z],
        [a, y + h, z],
        key,
        Math.max(1, Math.round(w / 16)),
      );
      wall(b, z, (sign * pi) / 2, () => gable(0, y, 0, d, h));
      box(x, y - 0.25, z + (sign * d) / 2, w + 0.4, 0.7, 1.1, copper);
    }
    box(x, y + h - 0.22, z, w + 0.4, 0.6, 0.65, iron);
  }
  function taper(x, z, w, d, y, h, topW, topD, key) {
    for (let i = 0; i < 4; i++)
      wall(x, z, (i * pi) / 2, () => {
        const [a, b, c, d1] = (i % 2 ? [d, w, topD, topW] : [w, d, topW, topD]).map((n) => n / 2);
        slope([-a, y, b], [a, y, b], [c, y + h, d1], [-c, y + h, d1], key, Math.max(1, Math.round(a / 9)));
      });
  }

  // Annenberg Hall. Individual buttresses break up the long stained-glass wall.
  // Leave a real recess behind the seven arches in the west wall.
  masonry(-106, 0, 0, 176, 45, 66.6);
  masonry(-197, 19, 0, 6, 26, 66.6);
  for (const side of sides) masonry(-197, 0, side * 26.8, 6, 19, 13);
  pitched(-109, 0, 182, 66.6, 45, 41, "nave");
  for (let i = 0; i < 76; i++) box(-199 + 2.13 * i, 86, 0, 0.88, 0.94, 0.54, buff);
  for (const side of sides)
    wall(-110, side * 33.3, side === 1 ? 0 : pi, () => {
      band(0, 3.4, 0.16, 180);
      band(0, 20, 0.17, 180);
      teeth(0, 43.3, 0.1, 180, 125);
      band(0, 44, 0.25, 180);
      for (let i = 0; i <= 9; i++) {
        const x = -70 + i * 15.6;
        masonry(x, 0, 0.8, 2.42, 42.9, 1.9);
        for (const h of [3.4, 19.9, 39.8]) box(x, h, 1.08, 2.85, 0.78, 2.2, sandstone);
        if (i === 9) break;
        for (const s of sides) {
          const u = x + 7.8 + s * 3;
          arch(u, 21.7, 0.2, 5.1, 17.6, 0.41);
          panel(u, 21.7, 0.26, 0.14, 16.6, iron);
          sash(u, 7, 0.08, 3.8, 8.4);
          box(u, 15.4, 0.18, 4.75, 0.82, 0.76, sandstone);
          box(u, 6.6, 0.18, 4.65, 0.45, 0.73, buff);
        }
        peaked(x + 7.8, 37, 0.63, 12.2, 5.42, sandstone);
        ring(x + 7.8, 39.8, 0.45, 1.35, 1.35, black, 12);
        ring(x + 7.8, 39.8, 0.49, 1.5, 0.32, buff, 12);
      }
      // Projecting end porches
      const x = -80 * side;
      masonry(x, 0, 7, 19.7, 24, 15);
      wall(x, 7, pi / 2, () => pitched(0, 0, 15.4, 20, 24, 12, "spire"));
      arch(x, 2, 14.68, 9.4, 18, 1.14, sandstone, false);
      band(x, 22.6, 14.65, 20);
      box(x, -1.52, 15.52, 13.6, 2.02, 2.1, 0xb2a597);
      masonry(x, -1.52, 7, 19.7, 1.52, 15);
      box(x, 0.5, 14.99, 13.6, 0.54, 1.18, 0xc7b49f);
      for (const sign of sides) {
        const u = x + sign * 2.17;
        panel(u, 1, 14.8, 4.16, 10.4, 0x532f25);
        panel(u, 5.2, 14.84, 3.53, 5.72, 0x293236);
        panel(u, 1.48, 14.84, 3.53, 3.25, 0x38221d);
        box(x + sign * 0.41, 4.2, 14.95, 0.1, 1.5, 0.19, buff);
      }
    });

  function rose(x, y, z, r) {
    ring(x, y, z, r, r, black);
    ring(x, y, z + 0.05, r * 0.93, r * 0.93, 0x354153);
    ring(x, y, z + 0.09, r, 0.48, buff);
    for (let i = 0; i < 8; i++) {
      const a = (pi * i) / 4,
        c = Math.cos(a),
        s = Math.sin(a);
      ring(x + r * 0.64 * c, y + r * 0.64 * s, z + 0.13, r * 0.249, 0.25, sandstone, 16);
      bar(
        x,
        y,
        x + r * 0.88 * Math.cos(a + pi / 8),
        y + r * 0.88 * Math.sin(a + pi / 8),
        z + 0.18,
        0.26,
        pale,
      );
    }
    ring(x, y, z + 0.24, r * 0.18, 0.32, buff, 16);
  }
  function greatWindow(y, z, w, h, count) {
    arch(0, y, z, w, h, 0.98, sandstone, false);
    const pitch = (w - 1.25) / count;
    for (let i = 0; i < count; i++) {
      const x = (i - (count - 1) / 2) * pitch;
      arch(x, y + 0.35, z + 0.28, pitch - 0.54, h - w * 0.58, 0.26, buff);
      panel(x, y + 0.45, z + 0.36, 0.13, h - w * 0.68, iron);
      ring(x, y + h - w * 0.54, z + 0.47, pitch * 0.38, 0.24, buff, 14);
    }
    rose(0, y + h - 0.33 * w, z + 0.5, w * 0.256);
    for (const sign of sides) rose(sign * w * 0.343, y + h - 0.474 * w, z + 0.49, w * 0.09);
  }
  wall(-200, 0, -pi / 2, () => {
    drawSteps({ surface, box, panel });
    // Deep reveals, paired columns and pale keystones above Loker Commons.
    const stone = 0xc8ad8d,
      shaft = 0x966e55;
    masonry(0, 0, -2.8, 40.6, 4.5, 5.6);
    box(0, 4.4, -0.38, 95.5, 0.65, 1.48, stone);
    surface("trim", pale, [
      [-47.75, 5.05, 0.36],
      [47.75, 5.05, 0.36],
      [47.75, 5.54, 0],
      [-47.75, 5.54, 0],
    ]);
    for (const y of [3.58, 3.93]) panel(0, y, 0.17, 95.5, 0.24, black);
    box(0, 5, -0.61, 40.6, 0.43, 1.4, stone);
    box(0, 18.55, -2.91, 40.6, 0.53, 6.04, 0x78513d);
    panel(0, 4.6, -5.97, 40.6, 14, 0x2c1f1b);
    for (const h of [1, 18.9]) band(0, h, 0.16, 95.5);
    for (const h of [20, 44, 67]) band(0, h, 0.12, Math.min(66, (86 - h) * 1.51));
    for (let i = 0; i < 8; i++) {
      const u = (i - 3.5) * 5.8;
      for (const d of [-0.72, -2.38]) {
        for (let j = 0; j < 10; j++) {
          const pt = (k, h) => [u + 0.51 * Math.cos((k * pi) / 5), h, d + 0.51 * Math.sin((k * pi) / 5)];
          surface("trim", shaft, [pt(j, 6.4), pt(j, 12), pt(j + 1, 12), pt(j + 1, 6.4)]);
        }
        box(u, 5.4, d, 1.49, 0.96, 1.5, stone);
        box(u, 6.28, d, 1.25, 0.33, 1.27, shaft);
        for (const sign of sides) box(u + sign * 0.49, 12.09, d + 0.58, 0.31, 0.3, 0.38, sandstone);
        box(u, 11.91, d, 1.27, 0.45, 1.28, shaft);
        box(u, 12.35, d, 1.58, 0.34, 1.6, stone);
      }
      if (i === 7) break;
      const mid = u + 2.9;
      for (const sign of sides) {
        const curve = (k, r, d) => {
          const a = (k * pi) / 18;
          return [
            mid + sign * ((5.8 + r) * Math.cos(a) - 2.9),
            12.68 + ((4.1 + r) * Math.sin(a)) / Math.sin(pi / 3),
            d,
          ];
        };
        for (let k = 0; k < 6; k++) {
          const a = curve(k, 0, 0),
            b = curve(k + 1, 0, 0);
          surface("brick", white, [a, b, [b[0], 19, 0], [a[0], 19, 0]]);
          surface("trim", stone, [a, b, curve(k + 1, 0, -3.15), curve(k, 0, -3.15)]);
          const rim = (lo, hi, color, d) =>
            surface("trim", color, [
              curve(k, lo, d),
              curve(k + 1, lo, d),
              curve(k + 1, hi, d),
              curve(k, hi, d),
            ]);
          rim(0, 0.22, pale, 0.05);
          rim(0.72, 1.04, black, 0.06);
          rim(1.06, 1.21, k % 2 ? brown : sandstone, 0.07);
        }
      }
      surface("trim", stone, [
        [mid - 0.37, 16.57, 0.08],
        [mid + 0.37, 16.57, 0.08],
        [mid + 0.57, 17.74, 0.08],
        [mid - 0.57, 17.74, 0.08],
      ]);
    }
    greatWindow(21, 0.45, 32, 45, 5);
    for (const s of sides) panel(s * 2, 69, 0.22, 2.3, 6, shadow);
    finial(0, 85.5, 0, 4);
  });

  // The low north addition follows the extended return behind the dining hall.
  masonry(-109.5, 0, -49.8, 113, 19, 33.4);
  box(-109.5, 18.9, -49.8, 114, 0.7, 34, iron);
  box(-142, 19.6, -50, 30, 6.5, 9, 0x827a72);
  box(-142, 26.1, -50, 31, 0.5, 9.6, iron);
  for (let k = 0; k < 4; k++) box(-142, 20 + k * 1.2, -54.6, 27, 0.4, 0.35, black);
  wall(-75, -66.5, pi, () => {
    for (let j = -2; j <= 2; j++) sash(j * 8, 4, 0.16, 4.2, 8.7);
    band(0, 14.7, 0.1, 44);
  });

  // Trace the curved return of the service wing from the E-3 roof outline.
  const wing = [
    [-170, -65],
    [-170, -87],
    [-164, -89],
    [-151, -102],
    [-135, -112],
    [-105, -127],
    [-87, -92],
    [-98, -92],
    [-98, -65],
  ];
  for (const [i, [x, z]] of wing.entries()) {
    const [X, Z] = wing[(i + 1) % wing.length],
      w = Math.hypot(X - x, Z - z);
    surface("trim", iron, [
      [x, 17.3, z],
      [X, 17.3, Z],
      [-130, 17.3, -95],
    ]);
    wall((x + X) / 2, (z + Z) / 2, Math.atan2(Z - z, x - X), () => {
      panel(0, 0, 0, w, 17.3, white, "brick");
      box(0, 17.2, 0, w + 0.45, 0.65, 0.75, iron);
      band(0, 14.7, 0.1, w);
      if (i === wing.length - 1) return;
      const lights = Math.floor(w / 8);
      for (let j = 0; j < lights; j++) sash(((j + 0.5) / lights - 0.5) * w, 4, 0.16, 4.2, 8.7);
    });
  }

  // Transept, flanked by four steeply capped pavilions.
  masonry(0, 0, 0, 79, 60, 63);
  masonry(0, 0, 0, 30, 62, 113);
  wall(0, 0, pi / 2, () => pitched(0, 0, 113, 30, 62, 22, "spire"));
  for (const sign of sides)
    wall(0, 0, sign === 1 ? 0 : pi, () => {
      for (const side of sides) {
        const x = 27.3 * side;
        masonry(x, 0, 43.7, 24.8, 60, 25.6);
        taper(x, 43.7, 25.2, 26, 60.6, 42, 3.6, 4, "spire");
        box(x, 102.55, 43.7, 4, 0.76, 4.4, iron);
        finial(x, 103.25, 43.7, 5);
        // Dormers on the two outward sides of each spire.
        for (const angle of [0, (side * pi) / 2])
          wall(x, 43.7, angle, () => {
            masonry(0, 60, 11.2, 6.8, 9.1, 4);
            gable(0, 69, 13.23, 7.6, 5.5);
            arch(0, 61, 13.45, 2.7, 11, 0.33, sandstone);
            for (const s of sides) {
              surface("trim", brown, [
                [s * 3.4, 69, 13.2],
                [0, 74.5, 13.2],
                [0, 74.5, 9],
                [s * 3.4, 69, 9],
              ]);
            }
          });
        for (const angle of [0, (side * pi) / 2])
          wall(x, 43.7, angle, () => {
            const d = angle ? 12.42 : 12.82;
            for (const y of [3, 18, 35.2, 39.5, 56, 59.8]) band(0, y, d + 0.1, 24.8);
            for (const y of [36, 57.8]) teeth(0, y, d + 0.26, 24.5, 22);
            for (let j = -2; j <= 2; j++) {
              arch(j * 3.8, 42, d + 0.14, 2.46, 7.2, 0.36);
              peaked(j * 3.8, 47.6, d + 0.47, 3.76, 2.27, sandstone);
            }
            for (let j = -1; j <= 1; j++) {
              arch(j * 6.14, 21, d + 0.19, 4.6, 11.5, 0.48);
              panel(j * 6.14, 21, d + 0.28, 0.17, 10.5, iron);
              sash(j * 6.14, 6, d + 0.2, 4, 8.8);
              box(j * 6.14, 14.8, d + 0.25, 5, 0.65, 0.7, buff);
            }
          });
      }
      // Paired timber doors, carved archivolt and the tracery above it.
      for (const y of [3, 34.9, 51, 53.5, 56.1, 59, 62]) band(0, y, 56.62, 30);
      greatWindow(19, 57.08, 25.3, 32, 5);
      for (const s of sides) {
        const u = 13.85 * s;
        box(u, 2, 57, 1.28, 33, 1.31, brown);
        box(u, 2, 57.79, 0.68, 32.8, 0.5, sandstone);
        for (const y of [2, 15, 18, 33]) box(u, y, 57.47, 1.52, 1.2, 1.5, buff);
      }
      arch(0, 2, 57.22, 22, 15.8, 0.98, sandstone, false);
      for (const side of sides) {
        const x = side * 5;
        arch(x, 2, 57.65, 8.9, 12.4, 0.49, buff, false);
        for (const k of sides) {
          const u = x + k * 1.94;
          panel(u, 2.1, 57.86, 3.73, 9.3, 0x572b22);
          for (const h of [3, 6.5]) panel(u, h, 57.9, 2.9, 2.55, 0x371c19);
          box(u - k * 1.3, 5.9, 58, 0.19, 0.62, 0.21, buff);
        }
      }
      for (let i = 0; i < 5; i++) box(0, i * 0.4, 62 - i, 25, 0.42, 2.1, 0xa69583);
      ring(0, 67, 56.8, 2.12, 2.12, black);
      ring(0, 67, 56.87, 2.17, 0.29, buff);
      if (sign === 1) {
        surface(
          "inscription",
          white,
          [
            [-14, 55, 57.4],
            [14, 55, 57.4],
            [14, 59.5, 57.4],
            [-14, 59.5, 57.4],
          ],
          [0, 0.25, 1, 0.25, 1, 1, 0, 1],
        );
        teeth(0, 54.46, 56.98, 27, 42);
      }
      for (const s of sides) {
        box(s * 10.85, 2, 58.25, 0.88, 7.6, 0.94, pale);
        box(s * 10.85, 9.6, 58.25, 1.38, 0.81, 1.2, buff);
      }
      finial(0, 83.5, 56, 2.9);
    });

  // Tower arcades. Five openings on the long sides, six on the ends.
  masonry(0, 59, 0, 37, 83, 41.2);
  for (let i = 0; i < 4; i++)
    wall(0, 0, (i * pi) / 2, () => {
      const w = i % 2 ? 41.2 : 37,
        z = (i % 2 ? 37 : 41.2) / 2;
      for (const h of [88, 95, 103, 109, 113, 116, 131, 135, 141]) band(0, h, z + 0.12, w);
      if (i % 2 === 0) {
        masonry(0, 80, z + 4.9, 36, 12, 10.6);
        gable(0, 92, z + 10.22, 36, 23);
        peaked(0, 92, z + 10.49, 23, 16, brown);
        peaked(0, 92, z + 10.53, 24, 16.8, sandstone);
        box(0, 110, z + 10.34, 0.62, 2.9, 0.26, brown);
        box(0, 111.3, z + 10.36, 2.35, 0.58, 0.26, brown);
        arch(0, 92.22, z + 10.69, 4.1, 11.2, 0.44);
        band(0, 91.25, z + 10.56, 36);
        for (const s of sides) {
          slope([s * 18, 92, z + 10.2], [s * 18, 92, z], [0, 115, z], [0, 115, z + 10.2], "spire", 1);
        }
      } else for (const s of sides) arch(s * 5, 95, z + 0.2, 2.35, 8, 0.39);
      teeth(0, 114.2, z + 0.22, w, 30);
      teeth(0, 133.5, z + 0.22, w, 33);
      const count = i % 2 ? 6 : 5,
        step = (w - 4) / count;
      for (let k = 0; k < count; k++) {
        const x = step * (k - (count - 1) / 2);
        arch(x, 117, z + 0.33, step * 0.77, 11, 0.56, buff, false);
        peaked(x, 125, z + 0.69, step, 5.53);
        box(x - step / 2, 116, z + 0.3, 1.35, 7.6, 1.4, brown);
        box(x - step / 2, 123, z + 0.3, 1.83, 0.91, 1.66, buff);
        panel(x, 136.6, z + 0.25, step - 0.42, 3.9, shadow);
        ring(x, 138.56, z + 0.29, 1.5, 0.28, sandstone, 12);
      }
      const x = w / 2;
      masonry(x, 111, z, 2.84, 30, 2.84);
      for (const h of [114, 123, 131, 135, 141]) box(x, h, z, 3.56, 0.95, 3.56, buff);
      taper(x, z, 3.55, 3.55, 142, 9, 0.56, 0.56, "spire");
      finial(x, 151, z, 3.9);
    });
  taper(0, 0, 37.7, 41.8, 142, 48.8, 17.2, 21.6, "crown");
  box(0, 190.6, 0, 17.7, 1, 22.2, copper);
  for (let i = 0; i < 4; i++)
    wall(0, 0, (i * pi) / 2, () => {
      const w = i % 2 ? 22 : 17.5,
        z = i % 2 ? 8.75 : 11;
      // A narrow hooded opening on the modern roof, not the pre-fire clock.
      masonry(0, 156, z + 4.5, 4.9, 13.8, 8.4);
      gable(0, 169.8, z + 8.72, 5.7, 4.2);
      arch(0, 157, z + 9, 2.85, 13.8, 0.49, buff, false);
      box(0, 194, z, w, 0.22, 0.18, iron);
      for (let j = 0; j < 12; j++) box(w * (j / 12 - 0.5), 191.4, z, 0.18, 2.7, 0.2, iron);
      finial(w / 2, 191.4, z, 5.3);
    });

  // Polygonal east end. Three separate slopes break at the theatre clerestory.
  const rim = [
    [39, 53],
    [58, 53],
    [89.1, 42.8],
    [108, 16.3],
    [108, -16.3],
    [89.1, -42.8],
    [58, -53],
    [39, -53],
  ];
  function inset(i, stage) {
    const [x, z] = rim[i],
      k = [1, 0.582, 0.275][stage];
    return [x < 58 ? x : 58 + (x - 58) * k, z * k];
  }
  // Close the high west end of the theatre roof where it meets the crossing.
  masonry(28.5, 60, 0, 21.1, 30, 29.2);
  box(28.5, 90, 0, 21.1, 0.2, 29.2, iron);
  for (const s of sides) {
    slope([18, 61, s * 31], [39, 61, s * 31], [39, 90, s * 14.575], [18, 90, s * 14.575], "theatre", 2);
    surface("brick", white, [
      [18, 61, s * 31],
      [18, 61, s * 14.575],
      [18, 90, s * 14.575],
    ]);
  }
  for (let j = 0; j < rim.length - 1; j++) {
    const [a, b] = rim[j],
      [c, d] = rim[j + 1],
      w = Math.hypot(c - a, d - b);
    wall((a + c) / 2, (b + d) / 2, Math.atan2(b - d, c - a), () => {
      const east = j >= 2 && j <= 4;
      masonry(0, -1.6, -1, w + 0.03, 45.6, 2);
      if (!east) for (const y of [3.2, 6.3, 19.5, 22, 34.5, 42.8]) band(0, y, 0.08, w);
      teeth(0, 41.8, 0.25, w, Math.round(w / 1.35));
      if (j === 3) drawEastSteps({ box, panel, bar, wall, surface });
      if (east) drawEscape({ box, bar, surface, panel, band, w, iron, j, ring });
      if (j > 0 && j < 6) {
        for (const s of sides) {
          masonry(s * (w / 2 - 1), -1.6, 0.5, 2.3, 44.2, 1.5);
          if (east) continue;
          for (const y of [3.2, 19.5, 22]) box(s * (w / 2 - 1), y, 0.87, 2.44, 0.69, 1.5, buff);
          sash(s * 4.4, 8, 0.14, 3.6, 9);
        }
      }
      const sill = east ? 29 : 33;
      masonry(0, sill, -2, 11, 44.2 - sill, 6.2);
      gable(0, 44.2, 1.13, 11.8, 13.8);
      if (!east) {
        arch(0, 34.8, 1.42, 6, 12, 0.64, buff);
        panel(0, 34.8, 1.5, 0.22, 11, iron);
        ring(0, 49.4, 1.24, 1.25, 1.25, shadow, 12);
      }
      finial(0, 57.5, 1, 2.3);
      for (const s of sides)
        surface(
          "spire",
          white,
          [
            [s * 5.9, 44, 1.1],
            [s * 5.9, 44, -17],
            [0, 58, -17],
            [0, 58, 1.1],
          ],
          [0, 0, 1, 0, 1, 1, 0, 1],
        );
    });
    const pt = (i, stage, y) => {
      const [x, z] = inset(i, stage);
      return [x, y, z];
    };
    const strip = (lo, hi, y, Y, key) =>
      slope(pt(j, lo, y), pt(j + 1, lo, y), pt(j + 1, hi, Y), pt(j, hi, Y), key, 2);
    strip(0, 1, 44, 61, "spire");
    strip(1, 2, 61, 90, "theatre");
    surface("trim", iron, [pt(j, 2, 90), pt(j + 1, 2, 90), [39, 90, 0]]);
  }

  return batches;
}

// Cache the geometry templates across block rebuilds. The renderer owns
// the GPU buffers and disposes them with the rest of the current block.
let templates;
export function createMemorialHall() {
  if (!templates) {
    templates = [];
    for (const [key, batch] of drawHall()) {
      const geometry = new T.BufferGeometry();
      for (const [name, values, size] of [
        ["position", batch.pos, 3],
        ["color", batch.col, 3],
        ["uv", batch.uv, 2],
      ])
        geometry.setAttribute(name, new T.Float32BufferAttribute(values, size));
      geometry.setIndex(batch.index);
      geometry.computeVertexNormals();
      geometry.computeBoundingSphere();
      templates.push({ key, geometry });
    }
  }
  const group = new T.Group();
  group.name = "Memorial Hall";
  group.position.fromArray(tower);
  group.rotation.y = -ridgeAngle;
  for (const { key, geometry } of templates) {
    const mesh = new T.Mesh(geometry.clone(), hallMaterial(key));
    mesh.name = "Memorial Hall · " + key;
    mesh.userData.landmarkRow = hallRow;
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
  return group;
}
