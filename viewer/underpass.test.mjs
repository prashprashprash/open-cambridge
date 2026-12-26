import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { gunzipSync } from "node:zlib";
import { Group, DoubleSide, MeshLambertMaterial, Raycaster, Vector3 } from "three";
import { drawGround } from "./ground.js";
import { createTerrain, drapeGround } from "./terrain.js";
import {
  cutUnderpass,
  deckPoint,
  span,
  drawUnderpass,
  onRoad,
  roadStep,
  roadLevel,
} from "./campus/underpass.mjs";
import { drawSciencePlaza } from "./campus/science-plaza.mjs";
import { reviewCamera } from "./review-camera.mjs";

test("deck edges separate plaza visitors and road traffic, including long wheel moves", () => {
  for (const [end, dir] of [
    [0, 1],
    [span, -1],
  ]) {
    const above = deckPoint(end + dir * 12, 13),
      ramp = deckPoint(end - dir * 10, 13);
    assert.equal(roadStep(above, ramp, false), null);
    assert.equal(roadStep(above, ramp, true), true);
    assert.equal(roadStep(ramp, above, false), true);
  }
  for (const side of [-1, 1]) {
    const under = deckPoint(span / 2, side * 28),
      beyond = deckPoint(span / 2, side * 48);
    assert.equal(roadStep(under, beyond, true), null);
    assert.equal(roadStep(under, beyond, false), false);
    assert.equal(roadStep(beyond, under, false), false);
  }
});

test("open cuts reach the road, and the deck covers the same road with a clear bore", () => {
  const read = (name) => JSON.parse(gunzipSync(readFileSync(new URL("../walk/" + name, import.meta.url))));
  const streets = read("streets.json.gz"),
    { water } = read("sites.dat");
  const terrain = createTerrain(
    JSON.parse(readFileSync(new URL("../data/terrain.json", import.meta.url))),
    water,
  );
  const scene = new Group(),
    m = { mat: new MeshLambertMaterial({ side: DoubleSide }), w: 10, h: 10 };
  drawGround(
    scene,
    streets,
    water,
    -1300,
    -780,
    { walk: m, solid: m, grass: m, pave: m },
    { replaceLamp: onRoad, build: (_, b) => cutUnderpass(b) },
  );
  drapeGround(scene, terrain, -1300, -780);
  drawUnderpass(scene, terrain);
  drawSciencePlaza(scene, terrain);
  scene.updateMatrixWorld();
  const cast = (x, y, h, dy) =>
    new Raycaster(new Vector3(x, h, -y), new Vector3(0, dy, 0)).intersectObject(scene)[0];
  for (const [x, y] of [
    [-1030, -867],
    [-1595, -753],
    [-1653, -780],
    [-1555, -710],
  ]) {
    const top = cast(x, y, 45, -1);
    assert.equal(top.object.name, "Cambridge Street underpass");
    assert.ok(Math.abs(top.point.y - roadLevel(terrain, x, y, true)) < 0.4);
  }
  for (const d of [4, span / 2, span - 4])
    for (const lane of [-23, -11, 11, 23]) {
      const [x, y] = deckPoint(d, lane),
        pavement = roadLevel(terrain, x, y, true);
      const down = cast(x, y, pavement + 5, -1),
        up = cast(x, y, pavement + 5, 1),
        deck = cast(x, y, terrain.elevationAt(x, y) + 0.9, -1);
      assert.ok(Math.abs(down.point.y - pavement) < 0.2);
      assert.ok(up.point.y - pavement > 15 && up.point.y < deck.point.y);
      assert.equal(deck.object.name, "Science Center Plaza");
      assert.ok(Math.abs(deck.point.y - terrain.elevationAt(x, y) - 0.5) < 0.01);
    }
});

test("review cameras validate the grid, viewing angles and lift", () => {
  const view = reviewCamera("camera=-1300,-812,-1.315,0", ["lower"]);
  assert.deepEqual(view.focus, [-1300, -812]);
  assert.equal(view.lower, true);
  for (const bad of ["0,1,2", "0,1,2,NaN", "1,2,3,4", "0,0,0,0,-1", "30001,0,0,0"])
    assert.equal(reviewCamera("camera=" + bad), null);
});
