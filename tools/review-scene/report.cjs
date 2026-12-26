const { readFileSync, writeFileSync, existsSync, mkdirSync } = require("node:fs");
const { join } = require("node:path");

const escape = s => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll('"', "&quot;");

function inspect(dir, run, id, spec) {
  const path = join(dir, run, id);
  if (!existsSync(path + ".json")) return { error: "Missing capture" };
  const meta = JSON.parse(readFileSync(path + ".json", "utf8"));
  if (meta.error) return { error: meta.error };
  if (!existsSync(path + ".jpg")) return { error: "Missing image" };
  if (Object.keys(spec).some(key => spec[key] !== meta[key])) return { error: "Camera or viewport changed" };
  if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(meta.origin)) return { error: "Invalid origin" };
  return meta;
}

function report(plan, dir, target) {
  mkdirSync(dir, { recursive: true });
  const issues = [];
  const notesPath = join(dir, "review-notes.json");
  const notes = existsSync(notesPath) ? JSON.parse(readFileSync(notesPath, "utf8")) : [];
  const sections = plan.views.map(view => {
    const { id, check } = view;
    const spec = target(view);
    const before = inspect(dir, "before", id, spec), after = inspect(dir, "after", id, spec);
    const image = (run, item) => {
      if (item.error) {
        issues.push({ id, run, error: item.error });
        return '<p class="missing">' + escape(run + " · " + item.error) + '</p>';
      }
      const path = run + "/" + id + ".jpg";
      return `<figure><a href="${path}"><img loading="lazy" src="${path}" alt="${id} ${run}"></a>
        <figcaption><a href="${escape(item.origin + spec.url)}">${run} ↗</a> · ${escape(item.date)}</figcaption></figure>`;
    };
    if (!before.error && !after.error && before.browser !== after.browser)
      issues.push({ id, run: "both", error: "Different browser versions" });
    const previous = notes.find(row => row.id === id && row.view === spec.url);
    const reviewed = previous && !before.error && !after.error && before.browser === after.browser &&
      previous.capture === after.date && previous.baseline === before.date;
    const options = ["Unreviewed", "Looks right", "Needs work", "Unverified"].map(option =>
      `<option${reviewed && previous.status === option ? " selected" : ""}>${option}</option>`
    ).join("");
    return `<article id="${id}" data-capture="${escape(after.date || "")}" data-baseline="${escape(before.date || "")}"><h2>${escape(id)} <small>${spec.width} × ${spec.height}</small></h2>
      <p>${escape(check)}</p>
      <div class="pair">${image("before", before)}${image("after", after)}</div>
      <details><summary>Camera</summary><code>${escape(spec.url)}</code></details>
      <label>Review <select>${options}</select></label>
      ${previous && !reviewed ? "<small>Earlier notes retained. Recheck this pair.</small>" : ""}
      <textarea rows="2" aria-label="Notes on ${id}" placeholder="Observation, source, action to take">${escape(previous?.notes || "")}</textarea>
      </article>`;
  });
  const links = (plan.sources || []).map(({ name, url }) => `<a href="${escape(url)}">${escape(name)}</a>`);
  const html = `<!doctype html><html lang="en"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${escape(plan.title)} · Visual review</title>
    <style>
      body{background:#f4f2eb;color:#23363a;font:16px/1.55 system-ui;margin:3vw auto;width:min(95vw,1450px)}
      h1,h2,p{margin:0 0 .55rem}h2{text-transform:capitalize}small{font-weight:400;font-size:.75em}
      a{color:#126870}article{padding:1.4rem;background:#fff;margin:1.3rem 0;border-radius:12px}
      .pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1em}
      figure{margin:0;text-align:center}img{max-width:100%;max-height:72vh}
      figcaption,details{font-size:.9em;color:#4a6267;margin:.3em auto .7em;overflow-wrap:anywhere}
      textarea,button,select{font:inherit;padding:.45rem;border:1px solid #acb8bc;border-radius:.4em}
      textarea{width:100%;box-sizing:border-box;display:block;resize:vertical;margin-top:.5em}button{background:#174f56;color:#fff;cursor:pointer}
      .missing{color:#932e10;padding:1rem;background:#fbe8db;white-space:pre-wrap;overflow-wrap:anywhere}
      @media(max-width:650px){.pair{display:block}}
    </style>
    <h1>${escape(plan.title)}</h1>
    <p>${sections.length} paired views · ${issues.length} capture issues</p>
    <p>${links.join(" · ")}</p>
    <p>Check both views against the source. Inspect entrances, grade changes, wall textures, light and movement in Walk. Save your findings before closing.</p>
    <p>${plan.views.map(v => `<a href="#${v.id}">${v.id}</a>`).join(" · ")}</p>
    <button>Download review notes</button>
    ${sections.join("\n")}
    <script>
      document.querySelector("button").onclick = () => {
        const notes = [...document.querySelectorAll("article")].map(item => ({
          id: item.id, capture: item.dataset.capture, baseline: item.dataset.baseline, view: item.querySelector("code").textContent,
          status: item.querySelector("select").value, notes: item.querySelector("textarea").value
        }));
        const link = document.createElement("a");
        link.href = URL.createObjectURL(new Blob([JSON.stringify(notes, null, 2)], {type:"application/json"}));
        link.download = "review-notes.json";
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      };
    </script></html>`;
  writeFileSync(join(dir, "index.html"), html);
  writeFileSync(join(dir, "issues.json"), JSON.stringify(issues, null, 2) + "\n");
  return issues;
}
module.exports = { inspect, report };
