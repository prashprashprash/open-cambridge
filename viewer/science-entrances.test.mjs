import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { Group, Raycaster, Vector3 } from "three";
import { createScienceCenter, isScienceCenter, scienceWalls } from "./campus/science-center.mjs";
import { drawEastApproach, eastApproachLevel } from "./campus/science-east-entry.mjs";
import { drawWestApproach, westApproachLevel } from "./campus/science-west-entry.mjs";
import { readCity } from "./context.js";
import { createWalls } from "./roam.mjs";
import { buildingSite, createTerrain } from "./terrain.js";

test("Science Center approaches reach the doors without walking through them", async (t) => {
  const read = (path) => readFileSync(new URL("../" + path, import.meta.url));
  t.mock.method(globalThis, "fetch", async (path) => new Response(read(path)));
  const { B, streets, water } = await readCity();
  const building = B.find(isScienceCenter);
  const original = structuredClone(building[3]);
  const walls = createWalls([scienceWalls(building)]);
  assert.deepEqual(building[3], original, "Geometry must retain the city outline");
  const terrain = createTerrain(JSON.parse(read("data/terrain.json")), water);
  const hall = createScienceCenter();
  hall.updateMatrixWorld(true);
  function world(x, z) {
    const p = hall.localToWorld(new Vector3(x, 0, z));
    return [p.x, -p.z];
  }

  // Walk keeps the camera two feet from walls. Sweep past the threshold
  // to catch collisions at an upper storey's outline or a missing door.
  for (const [name, start, stop] of [
    ["plaza", [1, 145], [1, 125]],
    ["north", [7, -138], [7, -117]],
    ["east", [216, -43], [196.5, -43]],
    ["west", [-240, -46], [-207.5, -46]],
  ]) {
    await t.test(name, () => {
      const a = world(...start),
        b = world(...stop);
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        length = Math.hypot(dx, dy);
      assert.ok(!walls.inside(...a));
      for (const step of [0.5, 24]) {
        let p = a;
        for (let d = 0; d < length + 6; d += step)
          p = walls.move(...p, (dx * step) / length, (dy * step) / length);
        assert.ok(!walls.inside(...p));
        assert.ok(Math.hypot(p[0] - b[0], p[1] - b[1]) < 0.65, "Check the stop at " + stop);
      }
    });
  }

  await t.test("the Oxford Street retaining wall cannot be entered from below", () => {
    const a = world(231, -43),
      b = world(207, -43);
    const stop = walls.move(...a, b[0] - a[0], b[1] - a[1]);
    const limit = world(222.27, -43);
    assert.ok(Math.hypot(stop[0] - limit[0], stop[1] - limit[1]) < 0.1);
  });

  const [e, n] = world(1, 127);
  const [soffit] = new Raycaster(new Vector3(e, 5, -n), new Vector3(0, 1, 0)).intersectObject(hall);
  assert.ok(
    soffit && soffit.distance > 5 && soffit.distance < 11,
    "Missing overhead slab on the plaza route",
  );

  for (const enabled of [true, false]) {
    terrain.enabled = enabled;
    const base = buildingSite(building, terrain, streets).base + hall.position.y;
    const ground = new Group();
    drawEastApproach(ground, terrain, base);
    drawWestApproach(ground, terrain, base);
    ground.updateMatrixWorld(true);
    // Cambridge Historical Commission case 5482, existing conditions
    // (pp. 3–5). The west walk on p. 6 is a proposal.
    await t.test("west stair profile" + (enabled ? " on terrain" : " on flat ground"), () => {
      const west = (x, z) => westApproachLevel(terrain, ...world(x, z), base);
      assert.equal(west(-225.5, -75), null);
      const steps = Array.from({ length: 5 }, (_, j) => west(-226.5 + j, -46));
      for (let i = 1; i < steps.length; i++) assert.ok(steps[i] > steps[i - 1], "Missing west riser");
      assert.ok(Math.abs(steps.at(-1) - west(-215, -46)) < 0.01, "West landing is uneven");
    });
    // Start just off each approach and follow the stair or ramp to its
    // landing. Samples are offset from riser edges to avoid ambiguous hits.
    for (const [name, level, route] of [
      [
        "east stairs",
        eastApproachLevel,
        [
          [206, -67.4],
          [206, -43],
          [197, -43],
        ],
      ],
      [
        "east ramp",
        eastApproachLevel,
        [
          [205, 58.9],
          [205, -43],
          [197, -43],
        ],
      ],
      [
        "west stairs",
        westApproachLevel,
        [
          [-227.1, -46],
          [-208, -46],
        ],
      ],
    ]) {
      await t.test(name + (enabled ? " on terrain" : " on flat ground"), () => {
        const start = world(...route[0]);
        assert.equal(level(terrain, ...start, base), null);
        let previous = terrain.elevationAt(...start);
        let position = start;
        for (let i = 1; i < route.length; i++) {
          const [x, z] = route[i - 1],
            [X, Z] = route[i];
          const count = Math.ceil(Math.hypot(X - x, Z - z) * 2);
          for (let j = 0; j < count; j++) {
            const u = (j + 0.37) / count;
            const p = world(x + u * (X - x), z + u * (Z - z));
            position = walls.move(...position, p[0] - position[0], p[1] - position[1]);
            assert.ok(Math.hypot(p[0] - position[0], p[1] - position[1]) < 0.01, "Blocked at " + p);
            const y = level(terrain, ...p, base);
            const down = new Raycaster(new Vector3(p[0], y + 5, -p[1]), new Vector3(0, -1, 0));
            const [hit] = down.intersectObject(ground);
            assert.ok(hit && Math.abs(hit.point.y - y) < 0.05, "Paving disagrees with movement at " + p);
            const camera = y - 0.35;
            assert.ok(Math.abs(camera - previous) < 0.75, "Vertical jump at " + p);
            previous = camera;
          }
        }
        assert.ok(previous >= base - 0.35, "Landing below the sill");
      });
    }
  }
});
