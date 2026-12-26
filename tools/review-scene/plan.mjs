// Seed repeatable views from a footprint. Photos and entrance positions still
// require manual review. No municipal or generated viewer files are changed.
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { createWalls } from "../../viewer/roam.mjs";

const names = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"];
const rounded = (n) => +n.toFixed(3);

export function makePlan({ B, P }, row, id) {
  const b = B.find((b) => b[4] === row && b[0] === id && b[2] === "BLDG");
  if (!b) throw Error("Check the snapshot, row and building ID together");
  const lot = P[b[5][0]?.[0]];
  const pts = b[3].flatMap(([ring]) =>
    ring.filter((_, i) => i % 2 === 0).map((x, i) => [x / 10, ring[2 * i + 1] / 10]),
  );
  const bounds = (axis) => {
    const values = pts.map((p) => p[axis]);
    return [Math.min(...values), Math.max(...values)];
  };
  const [w, e] = bounds(0),
    [s, n] = bounds(1),
    cx = (w + e) / 2,
    cy = (s + n) / 2;
  const h = b[1] || 40,
    span = Math.max(e - w, n - s, h);
  // Intersect the radial line with all exterior rings, choosing the farthest
  // hit so an open courtyard does not become an exterior camera location.
  function edge(dx, dy) {
    let reach = -Infinity;
    for (const [ring] of b[3]) {
      for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
        const x = ring[j] / 10 - cx,
          y = ring[j + 1] / 10 - cy;
        const u = ring[i] / 10 - cx - x,
          v = ring[i + 1] / 10 - cy - y,
          det = dx * v - dy * u;
        if (Math.abs(det) < 1e-9) continue;
        const f = (x * dy - y * dx) / det;
        if (f >= 0 && f <= 1) reach = Math.max(reach, (x * v - y * u) / det);
      }
    }
    return reach;
  }
  const walls = createWalls(
    B.map((b) => {
      const box = [Infinity, Infinity, -Infinity, -Infinity];
      for (const [ring] of b[3])
        for (let i = 0; i < ring.length; i += 2) {
          const x = ring[i] / 10,
            y = ring[i + 1] / 10;
          box[0] = Math.min(box[0], x);
          box[1] = Math.min(box[1], y);
          box[2] = Math.max(box[2], x);
          box[3] = Math.max(box[3], y);
        }
      return Object.assign([...b], { box });
    }),
  );
  const views = [],
    gaps = [];
  for (const [i, name] of names.entries()) {
    let best;
    for (const turn of [0, -0.13, 0.13, -0.27, 0.27]) {
      const angle = (i * Math.PI) / 4 + turn,
        dx = Math.sin(angle),
        dy = Math.cos(angle);
      const distance = edge(dx, dy);
      if (!Number.isFinite(distance)) continue;
      const at = (f) => [cx + dx * (distance + f), cy + dy * (distance + f)];
      let clear = 0;
      for (let f = 2; f <= Math.min(170, Math.max(45, h * 1.2)); f += 2) {
        if (walls.inside(...at(f))) break;
        clear = f;
      }
      if (clear < 10 || clear <= (best?.clear ?? 0)) continue;
      const camera = [...at(clear - 3), Math.atan2(-dx, -dy), Math.min(0.42, Math.atan2(0.33 * h, clear))];
      best = { clear, camera: camera.map(rounded) };
    }
    if (best)
      views.push({
        id: name,
        camera: best.camera,
        check: "Check the " + name + " elevation, openings and contact with the ground.",
      });
    else gaps.push(name);
  }
  if (views.length)
    views.push({
      ...views[0],
      id: "phone",
      device: "phone",
      check: "Check framing, clearance and visibility in portrait.",
    });
  const roof = [
    cx + span * 0.55,
    cy - span * 0.92,
    -0.539,
    -0.59,
    Math.min(1450, span * 0.68 + h * 0.48),
  ].map(rounded);
  views.push(
    { id: "roof", camera: roof, check: "Compare massing, rooflines and site boundaries." },
    {
      id: "geometry",
      camera: roof,
      mode: "geometry",
      check: "Verify the underlying city view is unchanged.",
    },
  );
  return {
    title: id + " · row " + row,
    parcel: lot?.[2],
    gaps,
    sources: [{ name: "Cambridge GIS", url: "https://www.cambridgema.gov/gis" }],
    views,
  };
}

if (import.meta.main) {
  const data = JSON.parse(gunzipSync(readFileSync(new URL("../../walk/sites.dat", import.meta.url))));
  const plan = makePlan(data, Number(process.argv[2]), process.argv[3]);
  console.log(JSON.stringify(plan, null, 2));
}
