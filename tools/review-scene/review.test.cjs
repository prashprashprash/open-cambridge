const assert = require("node:assert/strict");
const { test } = require("node:test");
const { mkdtempDisposableSync, mkdirSync, writeFileSync, readFileSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { target, validate } = require("./review.cjs");
const { report } = require("./report.cjs");
const science = require("./science.json");

test("the manifest includes both levels, a narrow viewport and an unobstructed control", () => {
  validate(science);
  const urls = Object.fromEntries(science.views.map((v) => [v.id, target(v)]));
  assert.match(urls.below.url, /~lower$/);
  assert.equal(urls.phone.url, urls.plaza.url);
  assert.ok(urls.phone.width < urls.plaza.width);
  assert.equal(urls.geometry.url, urls.roofs.url + "~geometry");
});

test("invalid cameras, unsafe paths, duplicate IDs and untrusted protocols are rejected", () => {
  const v = science.views[0];
  for (const patch of [
    { id: "../file" },
    { camera: [0, 0, 0] },
    { camera: [0, 0, 0, 9] },
    { camera: [0, 0, 0, 0, -5] },
    { device: "tablet" },
    { mode: "typo" },
    { check: "" },
  ])
    assert.throws(() => validate({ ...science, views: [{ ...v, ...patch }] }));
  assert.throws(() => validate({ ...science, views: [v, v] }));
  assert.throws(() => validate({ ...science, sources: [{ name: "unsafe", url: "javascript:alert(1)" }] }));
});

test("reports flag missing or mismatched captures and invalidate reviews after a new capture", (t) => {
  const out = mkdtempDisposableSync(join(tmpdir(), "review-scene-"));
  t.after(() => out.remove());
  const v = science.views[0];
  const plan = { ...science, title: "<Science>", views: [v] };
  const render = () => report(plan, out.path, target);
  const html = () => readFileSync(join(out.path, "index.html"), "utf8");
  const meta = { ...target(v), origin: "http://localhost:8000", browser: "123", date: "initial" };
  const write = (run, patch) => {
    const prefix = join(out.path, run, v.id);
    mkdirSync(join(out.path, run), { recursive: true });
    writeFileSync(prefix + ".json", JSON.stringify({ ...meta, ...patch }));
    writeFileSync(prefix + ".jpg", "sample");
  };
  assert.equal(render().length, 2);
  write("before");
  write("after", { error: "Interrupted" });
  assert.equal(render()[0].error, "Interrupted");
  write("after", { height: 600 });
  assert.match(render()[0].error, /viewport/);
  write("after", { browser: "124" });
  assert.match(render()[0].error, /browser/);
  write("after");
  const note = {
    id: v.id,
    view: meta.url,
    capture: meta.date,
    baseline: meta.date,
    status: "Looks right",
    notes: "<checked>",
  };
  writeFileSync(join(out.path, "review-notes.json"), JSON.stringify([note]));
  assert.deepEqual(render(), []);
  assert.match(html(), /&lt;Science&gt;/);
  assert.match(html(), /option selected>Looks right/);
  write("after", { date: "revised" });
  assert.deepEqual(render(), []);
  assert.doesNotMatch(html(), /option selected/);
  assert.match(html(), /&lt;checked&gt;/);
});

test("seeded views avoid neighboring footprints and flag blocked elevations", () => {
  const { makePlan } = require("./plan.mjs");
  const square = (id, row, x0, x1) => [
    id,
    44,
    "BLDG",
    [[[x0, -500, x1, -500, x1, 500, x0, 500]]],
    row,
    [[0, 100]],
  ];
  const source = { B: [square("hall", 17, -500, 500)], P: [["", "", "parcel"]] };
  assert.throws(() => makePlan(source, 17, "other"));
  const plan = makePlan(source, 17, "hall");
  validate(plan);
  assert.equal(plan.views.length, 11);
  assert.deepEqual(plan.gaps, []);
  assert.equal(plan.parcel, "parcel");
  source.B.push(square("neighbor", 18, 510, 1000));
  const blocked = makePlan(source, 17, "hall");
  assert.ok(blocked.gaps.includes("east"));
  assert.ok(!blocked.views.some((v) => v.id === "east"));
});
