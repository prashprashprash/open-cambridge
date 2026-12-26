import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { DoubleSide, Group, MeshLambertMaterial, Raycaster, Vector3 } from "three";
import { readCity } from "./context.js";
import { drawGround } from "./ground.js";
import { createNavigator } from "./navigation.mjs";
import { createWalls } from "./roam.mjs";
import { buildingSite, createTerrain, drapeGround } from "./terrain.js";
import { crossesWall, porticoStep, stairPatch } from "./campus/hall-stairs.mjs";
import { createScienceCenter, isScienceCenter } from "./campus/science-center.mjs";
import { drawSciencePlaza, plazaOwns } from "./campus/science-plaza.mjs";
import { cutUnderpass, deckPoint, onRoad, roadLevel, roadStep } from "./campus/underpass.mjs";

test("walks across the Science Center deck stay above Cambridge Street", async (t) => {
  const read = (path) => readFileSync(new URL("../" + path, import.meta.url));
  t.mock.method(globalThis, "fetch", async (path) => new Response(read(path)));
  const { B, streets, water } = await readCity();
  const walls = createWalls(B);
  const nav = createNavigator(streets.paths);
  const terrain = createTerrain(JSON.parse(read("data/terrain.json")), water);

  // Start outside the deck on the existing city sidewalk in Harvard Yard.
  const yard = [-1272, -875];
  const ground = new Group();
  const m = { mat: new MeshLambertMaterial({ side: DoubleSide }), w: 10, h: 10 };
  drawGround(
    ground,
    streets,
    water,
    ...yard,
    { walk: m, solid: m, pave: m, grass: m },
    {
      replaceLamp: (x, y) => plazaOwns(x, y) || onRoad(x, y),
      build(group, batches) {
        stairPatch.build(group, batches);
        cutUnderpass(batches);
      },
    },
  );
  drapeGround(ground, terrain, ...yard);
  const plaza = new Group();
  drawSciencePlaza(plaza, terrain);
  const science = createScienceCenter();
  science.position.y += buildingSite(B.find(isScienceCenter), terrain, streets).base;
  science.updateMatrixWorld();
  const furnishings = plaza.children.filter((mesh) => mesh.isInstancedMesh);
  const paving = plaza.children.filter((mesh) => mesh.isMesh && !mesh.isInstancedMesh);
  paving.push(ground.getObjectByName("Sidewalks and footpaths"));

  function checkStep(x, y) {
    const height = terrain.elevationAt(x, y);
    const down = new Raycaster(new Vector3(x, height + 6, -y), new Vector3(0, -1, 0), 0, 6);
    const [hit] = down.intersectObjects(paving);
    assert.ok(hit && Math.abs(hit.point.y - height - 0.5) < 0.16, `Paving gap at ${x}, ${y}`);
    down.far = hit.distance - 0.1;
    assert.equal(down.intersectObjects([...furnishings, science]).length, 0, `Obstacle at ${x}, ${y}`);
  }

  for (const [name, start, end] of [
    ["Yard to main doors", yard, [-1228, -713]],
    ["west end to Tanner Fountain", deckPoint(4, 24), deckPoint(310, 58)],
    ["west to east along the plaza", deckPoint(4, 22), deckPoint(376, 22)],
  ]) {
    await t.test(name, () => {
      const dx = end[0] - start[0],
        dy = end[1] - start[1];
      const length = Math.hypot(dx, dy);
      assert.ok(!walls.inside(...start));
      // Simulate continuous walking and a full wheel event. A long step
      // can cross a portal edge without ever landing on the boundary.
      for (const step of [0.5, 24]) {
        let from = start;
        for (let d = 0; d < length; d += step) {
          const amount = Math.min(step, length - d) / length;
          const delta = [dx * amount, dy * amount];
          const to = porticoStep(from, delta) || walls.move(...from, ...delta);
          assert.ok(!crossesWall(from, to));
          assert.equal(roadStep(from, to, false), false);
          assert.equal(roadLevel(terrain, ...to, false), null);
          assert.ok(nav.nearest(...to).dist < 700);
          assert.ok(Math.hypot(to[0] - from[0] - delta[0], to[1] - from[1] - delta[1]) < 0.001);
          if (step === 24 || d % 6 === 0) checkStep(...to);
          from = to;
        }
        assert.ok(Math.hypot(end[0] - from[0], end[1] - from[1]) < 0.001);
      }
    });
  }
});
