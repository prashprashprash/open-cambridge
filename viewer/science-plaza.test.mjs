import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { Group, Matrix4, Raycaster, Vector3 } from "three";
import { createTerrain } from "./terrain.js";
import { drawSciencePlaza, plazaOwns } from "./campus/science-plaza.mjs";

const terrain = createTerrain(JSON.parse(readFileSync(new URL("../data/terrain.json", import.meta.url))));
const plaza = new Group();
drawSciencePlaza(plaza, terrain);
plaza.updateMatrixWorld();

test("Science Center paving follows terrain and leaves the portal approaches alone", () => {
  for (const name of ["Science Center Plaza", "Science Center apron", "Yard brick walk"]) {
    const { position } = plaza.getObjectByName(name).geometry.attributes;
    for (let i = 0; i < position.count; i++) {
      const h = terrain.elevationAt(position.getX(i), -position.getZ(i));
      assert.ok(Math.abs(position.getY(i) - h - 0.5) < 0.001);
    }
  }
  for (const [east, north, covered] of [
    [-1517, -734, false],
    [-1494, -740, true],
    [-1298, -791, true],
    [-1134, -833, true],
    [-1110, -839, false],
  ]) {
    assert.equal(plazaOwns(east, north), covered);
    const ray = new Raycaster(new Vector3(east, 50, -north), new Vector3(0, -1, 0));
    const hits = ray.intersectObject(plaza.getObjectByName("Science Center Plaza"));
    assert.equal(!!hits.length, covered);
  }
});

test("the central route from the Yard to the Science Center clears the seating and planted beds", () => {
  const furnishings = plaza.children.filter((mesh) => mesh.isInstancedMesh);
  for (const east of [-1269, -1264, -1259]) {
    const path = new Raycaster(new Vector3(east, 28.4, 850), new Vector3(0.28, 0, -1).normalize(), 0, 143);
    assert.equal(path.intersectObjects(furnishings).length, 0);
  }
});

test("Tanner Fountain has 159 granite stones in a sixty-foot circle", () => {
  const stones = plaza.getObjectByName("Tanner Fountain");
  assert.equal(stones.count, 159);
  for (let i = 0; i < stones.count; i++) {
    const matrix = new Matrix4();
    stones.getMatrixAt(i, matrix);
    const { x, y, z } = new Vector3().setFromMatrixPosition(matrix);
    assert.ok(Math.hypot(x + 1175.7, z - 730.5) < 30);
    assert.ok(Math.abs(y - terrain.elevationAt(x, -z) - 0.79) < 0.001);
  }
});

test("the recessed Science Center canopy has paving and no tree through its soffit", () => {
  assert.ok(plazaOwns(-1255.7, -687.9));
  assert.ok(!plazaOwns(-1266, -728.7)); // Retain the next tree in the planted bed.
  const apron = plaza.getObjectByName("Science Center apron");
  for (const [east, north] of [
    [-1256, -688],
    [-1229, -707],
    [-1178, -699],
    [-1090, -673],
  ]) {
    const ray = new Raycaster(new Vector3(east, 50, -north), new Vector3(0, -1, 0));
    assert.ok(ray.intersectObject(apron).length, `Missing apron at ${east}, ${north}`);
  }
});
