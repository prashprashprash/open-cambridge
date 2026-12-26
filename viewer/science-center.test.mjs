import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { gunzipSync } from "node:zlib";
import { Box3, Raycaster, Vector3 } from "three";
import { createScienceCenter, isScienceCenter, scienceRow } from "./campus/science-center.mjs";
import { selectPilot } from "./pilot.js";

test("Science Center matches one city building, both parcels and the retained pilot", () => {
  const { B, P } = JSON.parse(gunzipSync(readFileSync(new URL("../walk/sites.dat", import.meta.url))));
  const found = B.filter(isScienceCenter);
  assert.equal(found.length, 1);
  const [b] = found;
  assert.equal(b[4], 8498);
  assert.equal(isScienceCenter({ ...b, 0: "266-20" }), false);
  assert.equal(isScienceCenter({ ...b, 4: 8497 }), false);
  assert.equal(isScienceCenter({ ...b, 2: "SHED" }), false);
  assert.deepEqual(
    b[5].map(([lot]) => P[lot][2]),
    ["F_759365_2962999", "F_760082_2962301"],
  );
  const pilot = selectPilot(-1268, -582).find((p) => p.id === b[0]);
  assert.equal(pilot.i, 89);
  const group = createScienceCenter();
  const bounds = new Box3().setFromObject(group, true);
  const outline = new Box3();
  for (const [ring] of b[3]) {
    for (let k = 0; k < ring.length; k += 2)
      outline.expandByPoint(new Vector3(ring[k] / 10, 0, -ring[k + 1] / 10));
  }
  for (const end of ["min", "max"]) {
    for (const axis of ["x", "z"]) {
      // The white brise-soleil projects into the plaza at the SW corner of the library.
      const allowance = end === "max" && axis === "z" ? 5 : 1;
      assert.ok(Math.abs(bounds[end][axis] - outline[end][axis]) < allowance, end + " " + axis);
    }
  }
  assert.ok(Math.abs(bounds.max.y - group.position.y - pilot.h) < 0.1);
  assert.equal(group.userData.ownFoundation, true);
  let triangles = 0;
  assert.ok(group.children.length <= 4);
  for (const mesh of group.children) {
    assert.equal(mesh.userData.landmarkRow, scienceRow);
    const { index, attributes } = mesh.geometry;
    assert.ok(index.array.every((x) => x < attributes.position.count));
    for (const attr of Object.values(attributes)) {
      assert.equal(attr.count, attributes.position.count);
      assert.ok(attr.array.every(Number.isFinite));
    }
    triangles += index.count / 3;
  }
  assert.ok(triangles < 55000);
});

test("the terrace setbacks and both domes rise above the open courtyard", () => {
  const hall = createScienceCenter();
  hall.updateMatrixWorld();
  function roof(x, z) {
    const origin = hall.localToWorld(new Vector3(x, 180, z));
    const [hit] = new Raycaster(origin, new Vector3(0, -1, 0)).intersectObject(hall);
    return hit ? hit.point.y - hall.position.y : null;
  }
  assert.equal(roof(100, 20), null);
  for (const [z, height] of [
    [112, 46.3],
    [81, 60.1],
    [53, 72.7],
    [22, 84.5],
    [0, 97.9],
    [-35, 124.7],
  ]) {
    assert.ok(Math.abs(roof(19, z) - height) < 0.15);
  }
  for (const x of [3, 34.6]) assert.ok(roof(x, -43) > 139);
});

test("the plaza portal sits behind its canopy, with a clear approach and grounded supports", () => {
  const hall = createScienceCenter();
  hall.updateMatrixWorld();
  const ray = (x, y, z, dx, dy, dz) =>
    new Raycaster(
      hall.localToWorld(new Vector3(x, y, z)),
      new Vector3(dx, dy, dz).transformDirection(hall.matrixWorld),
    ).intersectObject(hall)[0];
  // The new entrance occupies the full bay. Look for the curved drums
  // behind their open mouths, then the three flat swing leaves.
  for (const x of [-4.86, 2.9]) {
    const axis = ray(x, 4, 150, 0, 0, -1);
    assert.ok(Math.abs(axis.distance - 29.63) < 0.15);
    const drum = ray(x - 3, 4, 150, 0, 0, -1);
    assert.ok(drum.distance < axis.distance - 1.9);
  }
  for (const x of [9, 12, 18]) {
    const door = ray(x, 4, 150, 0, 0, -1);
    assert.ok(Math.abs(door.distance - 27) < 0.02);
    assert.ok(Math.abs(ray(x, 4, 127, 0, 1, 0).distance - 11) < 0.1);
  }
  for (const x of [-9.2, 14.6]) {
    for (const y of [-3, 13]) assert.ok(ray(x, y, 150, 0, 0, -1).distance < 27);
  }
});
