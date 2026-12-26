import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { gunzipSync } from "node:zlib";
import { Group, Raycaster, Vector3 } from "three";
import { drawUnderpass, roadLevel, roadStep } from "./campus/underpass.mjs";
import { createTerrain } from "./terrain.js";

const { paths } = JSON.parse(gunzipSync(readFileSync(new URL("../walk/streets.json.gz", import.meta.url))));
const terrain = createTerrain(JSON.parse(readFileSync(new URL("../data/terrain.json", import.meta.url))));
const flat = { enabled: false, elevationAt: () => 0 };

// Join the actual Walk centerlines at the two forks, where the two branches
// on each side meet the shared Cambridge Street segment. Coordinates here
// identify endpoints in the city's native tenths of a survey foot.
function segment(street, first, last) {
  const rows = paths.filter(([name, p]) => name === street && p[0] === first && p.at(-2) === last);
  assert.equal(rows.length, 1, `Check ${street} segment ${first} to ${last} against the snapshot`);
  const p = rows[0][1];
  return Array.from({ length: p.length / 2 }, (_, i) => [p[2 * i] / 10, p[2 * i + 1] / 10]);
}

function walk(points, ground) {
  let previous = points[0],
    lower = false,
    height = ground.elevationAt(...previous);
  let enteredTunnel = false;
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1],
      dx = points[i][0] - x,
      dy = points[i][1] - y;
    const count = Math.ceil(Math.hypot(dx, dy));
    for (let j = 1; j <= count; j++) {
      const next = [x + (dx * j) / count, y + (dy * j) / count];
      lower = roadStep(previous, next, lower);
      assert.notEqual(lower, null, `Blocked on the centerline at ${next}`);
      const level = roadLevel(ground, ...next, lower) ?? ground.elevationAt(...next);
      assert.ok(Math.abs(level - height) < 0.3, `Step of ${level - height} ft at ${next}`);
      // Beneath the plaza, choosing the upper level returns ordinary terrain.
      if (lower && roadLevel(ground, ...next, false) === null) enteredTunnel = true;
      previous = next;
      height = level;
    }
  }
  assert.ok(enteredTunnel, "Route missed the lower level");
  assert.equal(lower, false, "Route did not rejoin street level");
}

for (const [east, first] of [
  ["Broadway", -6614],
  ["Cambridge St", -6205],
]) {
  for (const [west, last] of [
    ["Peabody St", -17433],
    ["northwest fork", -19748],
  ]) {
    test(`walk both ways between ${east} and the ${west} approach without a vertical step`, () => {
      const points = [
        ...segment(east, first, -10023),
        ...segment("Cambridge St", -10023, -14981).slice(1),
        ...segment("Cambridge St", -14981, last).slice(1),
      ];
      for (const ground of [terrain, flat]) {
        walk(points, ground);
        walk(points.toReversed(), ground);
      }
    });
  }
}

test("Broadway joins at the rendered pavement height and the west fork has no hidden wall", () => {
  const scene = new Group();
  drawUnderpass(scene, terrain);
  scene.updateMatrixWorld();
  // The shared diagonal edge once had a different grade on each side.
  for (const t of [0.1, 0.3, 0.5, 0.7, 0.9]) {
    const x = -983 + 48 * t,
      y = -915 + 15 * t;
    const heights = [-0.2, 0.2].map((offset) => {
      const n = y + offset;
      const ray = new Raycaster(new Vector3(x, 15, -n), new Vector3(0, -1, 0));
      const [hit] = ray.intersectObject(scene);
      const level = roadLevel(terrain, x, n, true);
      assert.ok(hit && level !== null && Math.abs(hit.point.y - level) < 0.25, `Road mismatch at ${x}, ${n}`);
      return hit.point.y;
    });
    assert.ok(Math.abs(heights[0] - heights[1]) < 0.2);
  }
  const a = [-1520, -741.3],
    b = [-1520, -729.3];
  assert.equal(roadStep(a, b, true), true);
  const origin = new Vector3(a[0], roadLevel(terrain, ...a, true) + 5, -a[1]);
  const ray = new Raycaster(origin, new Vector3(0, 0, -1), 0, b[1] - a[1]);
  assert.equal(ray.intersectObject(scene).length, 0);
});
