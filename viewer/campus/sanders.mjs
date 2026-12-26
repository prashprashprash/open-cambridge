// East elevations seen in the Cambridge Historical Commission's 2023 awards,
// slide 77. Dimensions in local feet, estimated from the restoration photograph.
// The middle bay faces Quincy Street; escapes flank it on the oblique walls.
export function drawEscape({ j, w, box, panel, bar, ring, surface, band, iron }) {
  const stone = 0xd9b687,
    lintel = 0xaf8866,
    reveal = 0x623a32,
    glass = 0x536076;
  const middle = j === 3;
  const signs = [-1, 1];

  // The projecting courses turn around each brick pier.
  for (const y of [4, 21.5, 23, 29, 43.1]) {
    band(0, y, 0.11, w);
    for (const sign of signs) box(sign * (w / 2 - 1), y, 0.85, 2.46, 0.69, 1.58, stone);
  }
  if (!middle) {
    panel(0, 0.5, 0.04, w, 0.54, iron);
    panel(0, 2.88, 0.04, w, 0.23, reveal);
  }
  for (const sign of signs) {
    const x = sign * 9.25;
    panel(x, 7, 0.05, 7.5, 13.3, reveal);
    panel(x, 7.42, 0.09, 7.1, 12.6, 0xffffff, "brick");
    // Dark brick lozenges beside the gabled upper opening.
    for (let row = 0; row < 4; row++) {
      const y = 31.35 + 2.76 * row;
      for (let col = -1; col <= 1; col++) {
        const u = sign * (9.75 + 2.76 * col);
        for (const s of signs) {
          bar(u - 1.38, y, u, y + s * 1.38, 0.08, 0.16, reveal);
          bar(u + 1.38, y, u, y + s * 1.38, 0.08, 0.16, reveal);
        }
      }
    }
  }
  // Rectangular openings and a relief medallion in the pointed gable.
  panel(0, 29.6, 1.15, 6.9, 11.5, reveal);
  panel(0, 29.85, 1.19, 6.36, 10.95, glass);
  for (const sign of signs) box(sign * 3.8, 29.55, 1.28, 1, 11.68, 0.65, stone);
  box(0, 41.1, 1.21, 8.9, 0.82, 0.88, stone);
  for (let i = -1; i <= 1; i++) panel(i * 1.59, 29.85, 1.23, 0.13, 10.95, iron);
  for (const h of [33.1, 36.7]) panel(0, h, 1.24, 6.36, 0.19, iron);
  for (const sign of signs) {
    const x = sign * 4.3;
    surface("trim", stone, [
      [0, 41.92, 1.15],
      [x, 41.92, 1.15],
      [x * 0.72, 46.33, 1.15],
      [0, 50.06, 1.15],
    ]);
    bar(x * 0.72, 46.33, 0, 50.06, 1.2, 0.28, reveal);
    bar(x, 41.92, x * 0.72, 46.33, 1.2, 0.28, reveal);
  }
  ring(0, 45.3, 1.18, 3.45, 3.45, lintel);
  ring(0, 45.3, 1.22, 3.4, 0.42, stone);
  ring(0, 45.3, 1.23, 1.72, 1.72, 0x73503b);
  ring(0, 45.3, 1.26, 1.46, 1.46, stone);
  box(0, 29.06, 1.09, 9.04, 0.5, 1.02, stone);
  box(0, 6.5, 0.19, 7.6, 0.58, 0.77, stone);
  for (const x of [-2.0, -0.67, 0.67, 2]) panel(x, 4.96, 0.15, 0.67, 1.19, iron);
  for (const sign of signs) box(sign * 3.41, 7, 0.17, 0.77, 14, 0.76, lintel);
  panel(0, 7, 0.09, 6, 14, middle ? glass : 0x302d29);
  if (middle) {
    // A single sash lights the room above the service stair.
    for (let i = -2; i <= 2; i++) panel(i, 7, 0.15, 0.13, 14, iron);
    for (let h = 8; h < 21; h += 1.3) panel(0, h, 0.17, 6, 0.11, iron);
    box(0, 13, 0.19, 6.14, 0.28, 0.32, iron);
    return;
  }
  // Paired exit doors under divided transoms. A separate barred opening
  // sits at the foot of each bay.
  for (const [h, d] of [
    [12.4, 0.3],
    [29.65, 1.3],
  ]) {
    panel(0, h, d, 6, 7.55, 0x272832);
    panel(0, h, d + 0.03, 0.13, 7.55, iron);
    panel(0, h + 3, d + 0.07, 5.8, 0.2, 0x67636a);
  }
  panel(0, 0.15, 0.1, 6.2, 2.88, glass);
  for (let k = -5; k <= 5; k++) panel(k * 0.53, 0.15, 0.14, 0.11, 2.88, iron);
  box(0, 3.05, 0.23, 7.1, 0.46, 0.75, stone);

  // Reflect the return stair as a unit in the opposite bay. A beam has
  // both a broad web and a flange so it reads even from directly below.
  const mirror = j === 2 ? 1 : -1;
  const at = (x, y, z) => [mirror * x, y, z];
  function rail(a, b, size = 0.13, height = size) {
    const [x, y, z] = a,
      [X, Y, Z] = b;
    const len = Math.hypot(X - x, Z - z);
    const u = ((z - Z) * size) / len / 2,
      v = ((X - x) * size) / len / 2;
    surface("trim", iron, [at(x, y - height, z), at(X, Y - height, Z), at(X, Y, Z), at(x, y, z)]);
    surface("trim", iron, [
      at(x - u, y, z - v),
      at(X - u, Y, Z - v),
      at(X + u, Y, Z + v),
      at(x + u, y, z + v),
    ]);
  }
  function guard(a, b, count) {
    const [x, y, z] = a,
      [X, Y, Z] = b;
    rail([x, y + 3.35, z], [X, Y + 3.35, Z], 0.17);
    for (let i = 0; i <= count; i++) {
      const t = i / count,
        p = x + (X - x) * t,
        q = z + (Z - z) * t,
        h = y + (Y - y) * t;
      const r = i === 0 || i === count ? 0.095 : 0.052;
      const u = x === X ? 0 : r,
        v = z === Z ? 0 : r;
      surface("trim", iron, [
        at(p - u, h - 0.14, q - v),
        at(p + u, h - 0.14, q + v),
        at(p + u, h + 3.3, q + v),
        at(p - u, h + 3.3, q - v),
      ]);
    }
  }
  // Both stringers and the handrails end at the actual landing edges.
  // The two upper flights run in separate lanes; the last turns outward.
  function flight(a, b, n) {
    const [x, y, z] = a,
      [X, Y, Z] = b;
    const outside = x === X;
    const pt = (t, s) => [
      x + (X - x) * t + (outside ? s * 1.55 : 0),
      y + (Y - y) * t,
      z + (Z - z) * t + (outside ? 0 : s * 1.55),
    ];
    for (const s of signs) {
      rail(pt(0, s), pt(1, s), 0.18, 0.54);
      guard(pt(0, s), pt(1, s), n);
    }
    for (let i = 1; i <= n; i++) {
      const tread = (t, s, dy = 0) => {
        const [u, , v] = pt(t, s);
        return at(u, y + ((Y - y) * i) / n + dy, v);
      };
      const p = (i - 1) / n,
        q = i / n;
      surface("trim", iron, [tread(p, -1), tread(p, 1), tread(q, 1), tread(q, -1)]);
      surface("trim", iron, [tread(p, -1, -0.16), tread(p, 1, -0.16), tread(p, 1), tread(p, -1)]);
    }
  }
  const front = 7.65,
    back = 1.45,
    mid = (front + back) / 2;
  for (const [left, right, h] of [
    [-6, 2.85, 29.65],
    [9.9, 13.6, 21.05],
    [-6, 2.85, 12.45],
    [9.9, 13.6, 4.3],
  ]) {
    box((mirror * (left + right)) / 2, h - 0.44, front / 2, right - left, 0.44, front, iron);
    if (h > 7) guard([left, h, front], [right, h, front], Math.ceil((right - left) / 0.63));
    const outer = left < 0 ? left : right;
    guard([outer, h, back], [outer, h, front], 9);
    for (const x of [left + 0.28, right - 0.28]) {
      rail([x, h - 3.4, -0.1], [x, h - 0.29, front - 0.3], 0.27, 0.36);
      panel(mirror * x, h - 3.96, 0.18, 0.63, 0.98, iron);
    }
  }
  for (const x of [-5.7, 2.57, 10.18, 13.32]) {
    const h = x < 5 ? 29.65 : 21.05;
    box(mirror * x, -1, front - 0.28, 0.23, h + 1, 0.23, iron);
    box(mirror * x, -1.2, front - 0.28, 1.24, 1.52, 1.24, 0xb6afa2);
  }
  guard([2.85, 29.65, mid], [2.85, 29.65, front], 5);
  guard([9.9, 4.3, mid], [9.9, 4.3, front], 5);
  for (const edge of [9.9, 13.6]) {
    const inner = edge < 10 ? 10.2 : 13.3;
    rail([edge, 7.65, front], [inner, 7.65, front], 0.17);
  }
  box(mirror * 11.75, -1.2, 12.9, 5.34, 1.57, 3.44, 0xc3bcb0);
  box(mirror * 11.75, -1.2, 15.16, 5.34, 1.26, 1.08, 0xb4aea2);
  flight([11.75, 0.37, 12.7], [11.75, 4.3, front], 6);
  flight([9.9, 4.3, mid - 1.55], [2.85, 12.45, mid - 1.55], 13);
  flight([2.85, 12.45, mid + 1.55], [9.9, 21.05, mid + 1.55], 13);
  flight([9.9, 21.05, mid - 1.55], [2.85, 29.65, mid - 1.55], 13);
}
