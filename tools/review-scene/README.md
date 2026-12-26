# Inspect a Walk reconstruction

Use the **same cameras before and after** each revision. A complete report confirms image coverage. A person still needs to compare each view with the sources and walk the connections.

## Plan the views

Identify the snapshot, row, building ID and overlapping parcels. Generate a starting plan from the local Walk footprint with Node 24. For the Science Center in cambridge-2026-12-23, run this from the repository root.

```sh
node tools/review-scene/plan.mjs 8498 266-18 > /tmp/science-views.json
```

The planner checks the row and ID together. Starting north, it samples eight directions, adjusts the angle and distance to avoid adjacent footprints, then adds portrait and roof views. Inspect `gaps` for directions without a clear position. Check the actual framing for trees, fences and neighboring roofs. The planner cannot infer which openings are entrances or which roads go underground.

Use [science.json](science.json) as an example of an edited plan. Give each view a unique lowercase ID, what to check, and a camera array. Supply dated source links in the site's drawing notes and list the useful references in the manifest. Keep uncertain dimensions explicit.

Each camera uses the [Walk coordinate system](../../viewer/review-camera.mjs). Enter east and north in local US survey feet, yaw clockwise from north and tilt up from horizontal in radians. An optional fifth number lifts the eye by that many feet. Use `"mode": "lower"` for a road below a deck, `"mode": "geometry"` for a city control and `"device": "phone"` for a portrait viewport. Check street-level obliques around the building, an entrance, adjacent paving, the roof and a corresponding Geometry view. Test both ends and the interior of every passage.

The Science Center plan includes both ends of Cambridge Street, the road under the deck, the approach from the Yard, a narrow viewport from that same spot, Tanner Fountain, the front entry, east, west and north walls, and paired aerial views.

## Capture locally

Use Node 24. Serve a built copy of the project from its root with `python3 -m http.server 8000 --bind 127.0.0.1`. Use a version of Walk that understands `#camera=` on both sides of the comparison. To compare an older revision, add only the camera support to a separate copy before building it. Keep the municipal data identical.

In a second shell, install Playwright Core and its matching Chromium outside the project. With an existing setup, point `NODE_PATH` at the directory containing `playwright-core` and optionally set `CHROMIUM` to your local Chromium executable.

```sh
deps=$(mktemp -d)
npm install --prefix "$deps" --ignore-scripts --no-audit --no-fund playwright-core@1.66.1
node "$deps/node_modules/playwright-core/cli.js" install chromium --only-shell
export NODE_PATH="$deps/node_modules"
out=$(mktemp -d)
tool=tools/review-scene/review.cjs
plan=tools/review-scene/science.json
node "$tool" "$plan" "$out" before
```

Rebuild the viewer after changes with `python3 street_build.py`. Use the same shell variables for the next round. Add `--origin http://127.0.0.1:8001` to capture from another local port.

```sh
node "$tool" "$plan" "$out" after
node "$tool" "$plan" "$out" report
```

## Review and refine

Open the generated `index.html`. Compare each pair with its source, use the links under the images to walk the scene, and mark the result. Check whether the path connects to each door, stairs meet both landings, exterior walls meet the terrain, and the road and plaza stay at their respective levels. Look for stretched materials and repeated generic elements. Confirm the underlying Geometry view separately. Record uncertainty even if the drawing looks convincing.

Use **Download review notes** and put the downloaded `review-notes.json` into the output folder. A new report picks up those notes. Rerunning a subset replaces only its capture records. The previous comments remain available while the recaptured views return to Unreviewed.

```sh
node "$tool" "$plan" "$out" after east below west
node "$tool" "$plan" "$out" report
node --test tools/review-scene/review.test.cjs
```

Capture blocks off-site requests, checks that Walk selected the requested camera and records page errors and failed HTTP responses. The report exits nonzero for missing captures, camera or viewport changes, or different Chromium versions. It writes the partial report and `issues.json` so problems can be fixed. A phone view emulates screen size only. Weather, traffic, vegetation, shadows and the map can vary across renders. Compare the actual structures rather than relying on pixel equality. Keep the output folder local and outside the repository.

## Worked example

1. Register the [building](../../walk/SCIENCE-CENTER.md), [landscape](../../walk/SCIENCE-PLAZA.md) and [road](../../walk/UNDERPASS.md) against the same snapshot. Agree on the deck axis, heights and footprint before editing these in parallel. Give a separate reviewer the camera plan and sources.
2. Capture the baseline. Keep the generated east camera. Add an elevated north camera where the street view is obstructed, both portal approaches, the interior and a view across the deck. Keep the obscured view for context and flag the limits of what can be verified.
3. Compare the rebuilt scene with the source views. The first pass showed a foundation across the entrance, a tree in the canopy and mist hiding the fountain stones. Clear the building threshold, check canopy clearance and inspect the fountain again after thinning the mist.
4. Walk the connections. A still image missed a change of grade on the Broadway approach and a wall across a fork. Add tests along the routes and against the rendered triangles. Recapture the affected views and check the Geometry control.

Run the focused tests after installing the viewer dependencies. Follow with the repository checks in [AGENTS.md](../../AGENTS.md).

```sh
node --test viewer/science*.test.mjs viewer/underpass*.test.mjs tools/review-scene/review.test.cjs
```
