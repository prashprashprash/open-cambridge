// Cut only the illustrated ground, retaining every part of a crossing
// triangle outside the boundary. Vertices carry the original UVs and tint.
export function cutGround(b, local, left, right, lower, upper) {
  const planes = [
    [1, 0, -left],
    [-1, 0, right],
    [0, 1, -lower],
    [0, -1, upper],
  ];
  const { pos, uv, rgb, ix } = b;
  const coords = [];
  const point = (i) => (coords[i] ??= local(pos[3 * i], -pos[3 * i + 2]));
  const result = [];
  function emit(ids) {
    for (let j = 2; j < ids.length; j++) result.push(ids[0], ids[j - 1], ids[j]);
  }
  function split(a, d, t) {
    const index = pos.length / 3;
    for (const [arr, n] of [
      [pos, 3],
      [uv, 2],
      [rgb, 3],
    ])
      for (let j = 0; j < n; j++) arr.push(arr[a * n + j] * (1 - t) + arr[d * n + j] * t);
    if (b.types) b.types.push(b.types[a]);
    return index;
  }
  for (let i = 0; i < ix.length; i += 3) {
    const a = ix[i],
      d = ix[i + 1],
      e = ix[i + 2];
    const [ax, ay] = point(a),
      [dx, dy] = point(d),
      [ex, ey] = point(e);
    if (
      Math.max(ax, dx, ex) <= left ||
      Math.min(ax, dx, ex) >= right ||
      Math.max(ay, dy, ey) <= lower ||
      Math.min(ay, dy, ey) >= upper
    ) {
      result.push(a, d, e);
      continue;
    }
    let ids = [a, d, e];
    for (const [p, q, r] of planes) {
      if (ids.length < 3) break;
      const outside = [],
        inside = [];
      const side = (i) => point(i)[0] * p + point(i)[1] * q + r;
      let last = ids.at(-1),
        prev = side(last);
      for (const k of ids) {
        const dist = side(k);
        if (prev < 0 !== dist < 0) {
          const mid = split(last, k, prev / (prev - dist));
          inside.push(mid);
          outside.push(mid);
        }
        (dist < 0 ? outside : inside).push(k);
        last = k;
        prev = dist;
      }
      emit(outside);
      ids = inside;
    }
  }
  b.ix = result;
}
