import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { gunzipSync } from "node:zlib";
import { Box3, Raycaster, Vector3, Group, MeshLambertMaterial, DoubleSide } from "three";
import { createMemorialHall, hallRow, isMemorialHall } from "./campus/memorial-hall.mjs";
import { drawGround } from "./ground.js";
import {
  hallRetainingWall,
  porticoStep,
  westLocal,
  crossesWall,
  eastPoint,
  westPoint,
  stairPatch,
  stairHeight,
  tower,
} from "./campus/hall-stairs.mjs";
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
  // Use the brickwork above the stairs for wall extents. Ironwork projects past the city footprint.
  const upper = new Box3();
  for (const mesh of hall.children) {
    if (mesh.name !== "Memorial Hall · brick") continue;
    const pos = mesh.geometry.attributes.position;
    const point = new Vector3();
    for (let i = 0; i < pos.count; i++) {
      if (pos.getY(i) > 5)
        upper.expandByPoint(point.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld));
    }
  }
  for (const [drawn, source] of [
    [upper.min.x, -982.57],
    [upper.max.x, -668.19],
    [min.z, 613.08],
    [upper.max.z, 818.72],
    [max.y - tower[1], 196.723],
  ])
    assert.ok(Math.abs(drawn - source) < 5, `Expected ${drawn} within 5 ft of ${source}`);
  // The low south steps project beyond the E-3 wall, as far as deck 2417.
  const porches = JSON.parse(gunzipSync(readFileSync(new URL("../walk/porches.json.gz", import.meta.url))));
  const south = porches[hallRow].decks[1].filter((_, i) => i % 2);
  assert.ok(Math.abs(max.z + Math.min(...south) / 10) < 1);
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
  assert.ok(triangles < 55000);
});

test("brickwork keeps its 11-foot repeat around every corner, including the 45-degree north wing", () => {
  const brick = createMemorialHall().getObjectByName("Memorial Hall · brick");
  const { index, attributes: { position, uv } } = brick.geometry;
  for (let i = 0; i < index.count; i += 3) {
    for (let j = 0; j < 3; j++) {
      const a = index.getX(i + j),
        b = index.getX(i + ((j + 1) % 3));
      const feet = Math.hypot(
        position.getX(a) - position.getX(b),
        position.getY(a) - position.getY(b),
        position.getZ(a) - position.getZ(b),
      );
      const repeats = Math.hypot(uv.getX(a) - uv.getX(b), uv.getY(a) - uv.getY(b));
      assert.ok(Math.abs(11 * repeats - feet) < 0.0001, `Distorted brickwork on edge ${a}–${b}`);
    }
  }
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

test("the west stairs lead down from both ends and the Quincy stair stays between the rails", () => {
  for (const [u, h] of [
    [-50, null],
    [-38, -2.75],
    [-30, -5.5],
    [0, -11],
    [31, -5.5],
    [40, -2.75],
    [53, null],
  ]) {
    const level = stairHeight(...westPoint(u, 6));
    if (h === null) assert.equal(level, null);
    else assert.ok(Math.abs(h - level) < 0.01);
  }
  assert.equal(stairHeight(...westPoint(2, 20)), null);
  assert.ok(crossesWall(westPoint(0, 10), westPoint(0, 19)));
  assert.ok(!crossesWall(westPoint(51, 9), westPoint(27, 9)));
  assert.ok(crossesWall(eastPoint(-6, 6), eastPoint(6, 6)));
  assert.ok(!crossesWall(eastPoint(0, 17), eastPoint(0, 4)));
  assert.ok(Math.abs(stairHeight(...eastPoint(0, 9)) + 3.3) < 0.01);
});

test("only Illustrated opens the ground over the treads and lower landings", () => {
  const data = (name) => JSON.parse(gunzipSync(readFileSync(new URL("../walk/" + name, import.meta.url))));
  const streets = data("streets.json.gz"),
    { water } = data("sites.dat");
  const m = { mat: new MeshLambertMaterial({ side: DoubleSide }), w: 10, h: 10 };
  function ground(patch) {
    const g = new Group();
    drawGround(g, streets, water, -810, -760, { walk: m, solid: m, pave: m, grass: m }, patch);
    return g;
  }
  const hall = createMemorialHall(),
    art = ground(stairPatch),
    source = ground(null);
  hall.updateMatrixWorld();
  const down = ([e, n]) => new Raycaster(new Vector3(e, 4, -n), new Vector3(0, -1, 0));
  for (const pt of [
    westPoint(-27, 4),
    westPoint(0, 8),
    westPoint(35, 4),
    eastPoint(0, 10),
    eastPoint(0, 3),
  ]) {
    const ray = down(pt);
    assert.ok(ray.intersectObject(source).length);
    assert.equal(ray.intersectObject(art).length, 0);
    const [hit] = ray.intersectObject(hall);
    assert.equal(hit?.object.userData.landmarkRow, hallRow);
    assert.ok(Math.abs(hit.point.y - tower[1] - stairHeight(...pt)) < 0.65);
  }
  for (const pt of [westPoint(0, 19), westPoint(48, 8), eastPoint(5, 10)])
    assert.ok(down(pt).intersectObject(art).length);
});

test("Sanders has paired upper and lower landings on the diagonal bays and none over the center stair", () => {
  const hall = createMemorialHall();
  hall.updateMatrixWorld();
  function landings(x, z) {
    const origin = hall.localToWorld(new Vector3(x, 33, z));
    return new Raycaster(origin, new Vector3(0, -1, 0), 0, 26)
      .intersectObject(hall)
      .map((hit) => hit.point.y - tower[1]);
  }
  // Probe four feet out from the masonry, clear of windows and handrails.
  const angle = Math.atan2(26.5, 18.9);
  for (const sign of [-1, 1]) {
    const hits = landings(98.55 + 4 * Math.sin(angle), sign * (29.55 + 4 * Math.cos(angle)));
    for (const h of [12.45, 29.65]) assert.ok(hits.some((y) => Math.abs(y - h) < 0.05));
  }
  assert.deepEqual(landings(112, 0), []);
});

test("both outer arches open into the same covered passage, clear of doors and sills", () => {
  const hall = createMemorialHall();
  hall.updateMatrixWorld();
  for (const x of [-193, -190, -187]) {
    const along = new Raycaster(
      hall.localToWorld(new Vector3(x, 7, 54)),
      new Vector3(0, 0, -1).transformDirection(hall.matrixWorld),
      0,
      108,
    );
    assert.equal(along.intersectObject(hall).length, 0);
  }
  for (const z of [-45, 0, 45]) {
    const origin = hall.localToWorld(new Vector3(-190, 7, z));
    const up = new Raycaster(origin, new Vector3(0, 1, 0));
    assert.ok(up.intersectObject(hall)[0].distance < 13);
    const down = new Raycaster(origin, new Vector3(0, -1, 0));
    assert.ok(Math.abs(down.intersectObject(hall)[0].distance - 5.31) < 0.1);
  }
  const step = (from, to) =>
    porticoStep(
      from,
      to.map((v, i) => v - from[i]),
    );
  const a = westPoint(56, -10),
    b = westPoint(39, -10);
  assert.ok(step(a, b));
  assert.equal(step(westPoint(55, 2), b), null);
  let pos = b;
  for (let i = 0; i < 5; i++) pos = step(pos, westPoint(39, -22));
  assert.ok(Math.abs(westLocal(...pos)[1] + 10) < 4);
  assert.equal(stairHeight(...b), 1.69);
});

test("both transept flights rise from the path without a wall across the first step", () => {
  const { walls } = JSON.parse(gunzipSync(readFileSync(new URL("../walk/ancillaries.json.gz", import.meta.url))));
  const north = walls.find(([id]) => id === 2112);
  assert.ok(hallRetainingWall(...north));
  assert.equal(hallRetainingWall(2112, "WALL"), false);
  assert.equal(hallRetainingWall(169, "RETWALL"), false);

  const hall = createMemorialHall();
  hall.updateMatrixWorld();
  for (const [sign, front] of [[-1, 71], [1, 68]]) {
    for (const x of [-13, -5, 5, 13]) {
      const height = (d) => {
        const z = sign * (front - d);
        const ray = new Raycaster(hall.localToWorld(new Vector3(x, 9, z)), new Vector3(0, -1, 0));
        const [hit] = ray.intersectObject(hall);
        const walk = stairHeight(...westPoint(z, -200 - x));
        if (!hit) {
          assert.equal(walk, null);
          return null;
        }
        const y = hit.point.y - tower[1];
        assert.ok(walk !== null && Math.abs(walk - y) < 0.34);
        return y;
      };
      assert.equal(height(-0.7), null);
      const levels = [0.65, 1.95, 3.25, 4.55, 7].map(height);
      for (let i = 1; i < 4; i++) assert.ok(levels[i] - levels[i - 1] > 0.4);
      assert.ok(Math.abs(levels[4] - levels[3]) < 0.01);
    }
  }
});
