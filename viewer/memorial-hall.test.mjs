import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { gunzipSync } from "node:zlib";
import { Box3, Raycaster, Vector3 } from "three";
import { createMemorialHall, hallRow, isMemorialHall } from "./campus/memorial-hall.mjs";
import { selectPilot } from "./pilot.js";

test("Memorial Hall resolves to one building and its pilot on parcel 143-17", () => {
  const { B, P } = JSON.parse(gunzipSync(readFileSync(new URL("../walk/sites.dat", import.meta.url))));
  const matches = B.filter(isMemorialHall);
  assert.equal(matches.length, 1);
  const [b] = matches;
  assert.equal(b[4], 8306);
  assert.equal(b[0], "266-20");
  assert.equal(b[5].length, 1);
  const [[lot, overlap]] = b[5];
  assert.equal(overlap, 100);
  assert.deepEqual(P[lot].slice(1, 3), ["143-17", "F_760082_2962301"]);
  assert.equal(b[6][3], "E-3");
  assert.equal(isMemorialHall({ ...b, 4: hallRow + 1 }), false);
  assert.equal(isMemorialHall({ ...b, 0: "other" }), false);
  assert.equal(isMemorialHall(undefined), false);
  assert.equal(selectPilot(-778, -756, 485).filter((site) => site.id === b[0]).length, 1);
});

test("the illustrated exterior follows the E-3 envelope and batches by finish", () => {
  const hall = createMemorialHall();
  const { min, max } = new Box3().setFromObject(hall, true);
  // Allow for projecting trim and roof overhangs. World +Z points south.
  for (const [drawn, source] of [
    [min.x, -982.57],
    [max.x, -668.19],
    [min.z, 613.08],
    [max.z, 818.72],
    [max.y - min.y, 196.723],
  ])
    assert.ok(Math.abs(drawn - source) < 5, `Expected ${drawn} within 5 ft of ${source}`);
  assert.ok(hall.children.length <= 8);
  let triangles = 0;
  for (const mesh of hall.children) {
    assert.equal(mesh.userData.landmarkRow, hallRow);
    const { index, attributes } = mesh.geometry;
    triangles += index.count / 3;
    for (const attr of Object.values(attributes)) {
      assert.equal(attr.count, attributes.position.count);
      assert.ok(attr.array.every(Number.isFinite));
    }
    assert.ok(index.array.every((i) => i < attributes.position.count));
  }
  assert.ok(triangles < 50000);
});

test("picking the tower, transept or dining hall returns the same row", () => {
  const hall = createMemorialHall();
  hall.updateMatrixWorld();
  for (const [x, y] of [
    [0, 140],
    [0, 44],
    [-105, 28],
  ]) {
    const origin = hall.localToWorld(new Vector3(x, y, 200));
    const ray = new Raycaster(origin, new Vector3(0, 0, -1).transformDirection(hall.matrixWorld));
    const [hit] = ray.intersectObject(hall);
    assert.equal(hit?.object.userData.landmarkRow, hallRow);
  }
});
