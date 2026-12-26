// Local inspection tool. Playwright is optional and lives outside the viewer.
const { readFileSync, writeFileSync, mkdirSync } = require("node:fs");
const { resolve, join } = require("node:path");
const { parseArgs } = require("node:util");

const { reviewCamera } = require("../../viewer/review-camera.mjs");
const devices = { desktop: [1280, 800], phone: [393, 850] };
const json = path => JSON.parse(readFileSync(path, "utf8"));
const validName = /^[a-z][a-z0-9-]*$/;
function validate(plan) {
  if (!plan.title || !Array.isArray(plan.views) || !plan.views.length) throw Error("Supply a title and at least one view");
  const ids = new Set();
  for (const { id, camera, mode, device = "desktop", check } of plan.views) {
    if (typeof id !== "string" || !validName.test(id) || ids.has(id)) throw Error("Invalid or duplicate view " + id);
    ids.add(id);
    if (!Array.isArray(camera) || ![4, 5].includes(camera.length) || !camera.every(Number.isFinite) ||
        !reviewCamera("camera=" + camera.join(",")))
      throw Error("Invalid camera for " + id);
    if (![undefined, "lower", "geometry"].includes(mode) || !Object.hasOwn(devices, device) || typeof check !== "string" || !check.trim())
      throw Error("Check mode, device and instructions for " + id);
  }
  if (!plan.sources?.length) throw Error("Supply at least one reference source");
  for (const { name, url } of plan.sources)
    if (!name || new URL(url).protocol !== "https:") throw Error("Expected a named HTTPS source");
}
function target({ camera, mode, device = "desktop" }) {
  const [width, height] = devices[device];
  const hash = "camera=" + camera.join(",") + (mode ? "~" + mode : "");
  return { url: "/walk.html?light=day#" + hash, width, height };
}

async function capture(views, dir, run, origin) {
  if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) throw Error("Use a loopback HTTP origin with port");
  mkdirSync(join(dir, run), { recursive: true });
  const { chromium } = require("playwright-core");
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"]
  });
  try {
    for (const view of views) {
      const spec = target(view);
      const base = join(dir, run, view.id);
      const meta = { ...spec, origin, browser: browser.version(), date: new Date().toISOString() };
      // Invalidate stale screenshots if the renderer exits halfway through a retry.
      writeFileSync(base + ".json", JSON.stringify({ ...meta, error: "Incomplete capture" }));
      const page = await browser.newPage({
        viewport: { width: spec.width, height: spec.height }, serviceWorkers: "block"
      });
      const errors = [];
      page.on("pageerror", e => errors.push(e.message));
      page.on("response", r => {
        if (r.status() >= 400) errors.push(r.status() + " " + r.url());
      });
      await page.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
      try {
        await page.goto(origin + spec.url, { waitUntil: "domcontentloaded" });
        await page.locator("#cover[hidden]").waitFor({ state: "attached", timeout: 90000 });
        const scene = page.locator("#scene");
        await scene.waitFor({ state: "visible" });
        const requested = spec.url.split("#")[1].split("~")[0];
        if (await scene.getAttribute("data-camera") !== requested) throw Error("Walk did not select " + requested);
        if (await page.locator("#detail").isVisible()) await page.locator("#close").click();
        await page.evaluate(async () => {
          await document.fonts.ready;
          for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
        });
        const image = await page.screenshot({ type: "jpeg", quality: 91, timeout: 60000 });
        if (errors.length) throw Error(errors.join("\n"));
        if (image.byteLength < 6000) throw Error("Suspiciously small screenshot");
        writeFileSync(base + ".jpg", image);
        console.log(run, view.id, spec.url);
      } catch (e) {
        meta.error = String(e.message);
        console.error(run, view.id, meta.error);
        process.exitCode = 1;
      } finally {
        writeFileSync(base + ".json", JSON.stringify(meta, null, 2) + "\n");
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
}

async function main(args) {
  const { positionals: [file, dir, run, ...names], values } = parseArgs({
    args, allowPositionals: true, options: { origin: { type: "string", default: "http://127.0.0.1:8000" } }
  });
  if (!file || !dir || !["before", "after", "report"].includes(run))
    throw Error("Usage: node review.cjs PLAN OUT before|after|report [view ...] [--origin http://127.0.0.1:8000]");
  const plan = json(file);
  validate(plan);
  const views = plan.views.filter(v => !names.length || names.includes(v.id));
  if (names.length && views.length !== names.length) throw Error("Unknown or repeated view name");
  if (run === "report") {
    const issues = require("./report.cjs").report(plan, resolve(dir), target);
    console.log(join(dir, "index.html"), issues.length, "capture issues");
    if (issues.length) process.exitCode = 1;
    return;
  }
  await capture(views, resolve(dir), run, values.origin);
}
if (require.main === module) main(process.argv.slice(2)).catch(e => {
  console.error(e.message);
  process.exitCode = 1;
});
module.exports = { target, validate };
