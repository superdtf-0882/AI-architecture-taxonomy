// Self-test that the 3D chart, and everything that existed only to feed it, stay out (OKF-TOGAF#301).
//
// Offline, from the files git would build: the chart, its button, the endpoint that stored visitors' entries,
// and their packages are gone; the page still names a visitor's archetype and offers the scoring card, under
// the sentence the owner approved. It reads the source, not the built page or the live site.
// Run: node scripts/chart-out-self-test.mjs   (exit 1 on a failing case)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (p) => { try { return fs.readFileSync(path.join(root, p), "utf8"); } catch { return ""; } };
const json = (p) => { try { return JSON.parse(read(p)); } catch { return {}; } };
let bad = 0;
const ok = (c, what, shown) => { console.log("  " + (c ? "PASS" : "FAIL") + "  " + what + (shown ? "   " + shown : "")); if (!c) bad = 1; };
const walk = (d) => (fs.existsSync(path.join(root, d)) ? fs.readdirSync(path.join(root, d), { withFileTypes: true }) : [])
  .flatMap((e) => (e.isDirectory() ? walk(d + "/" + e.name) : [d + "/" + e.name]));

console.log("SELF-TEST -- the 3D chart and its entries stay out (OKF-TOGAF#301).\n");

const files = ["app", "components", "lib"].flatMap(walk);
const code = files.filter((f) => /\.(jsx?|mjs|cjs|tsx?)$/.test(f));
ok(code.includes("app/page.jsx") && code.length >= 5, "the app's code is read", code.length + " files");

for (const [what, word] of [
  ["the chart's library", /plotly/i],
  ["a 3D view", /\b3-?D\b|scatter3d|Chart3D/i],
  ["the community entries", /community/i],
  ["the entries' endpoint", /api\/entries/i],
  ["the store", /redis|@vercel\/kv/i],
]) {
  const hits = code.filter((f) => word.test(f) || word.test(read(f)));
  ok(hits.length === 0, "no code names " + what, hits.join(", "));
}
const routes = files.filter((f) => /(^|\/)route\.(jsx?|mjs|tsx?)$/.test(f) || f.startsWith("app/api/") || f.startsWith("pages/api/")).concat(walk("pages"), walk("api"), walk("src"));
ok(routes.length === 0, "the site has no endpoint of its own", routes.join(", "));
ok(!code.some((f) => /\bfetch\s*\(/.test(read(f))), "the page sends and fetches nothing");
ok(!code.some((f) => /process\.env/.test(read(f))), "the code reads no setting from the host");

const pkg = json("package.json");
const locked = Object.keys(json("package-lock.json").packages || {});
ok(locked.length > 0, "the lock file is read");
for (const name of ["plotly.js-dist-min", "redis"]) {
  ok(!(name in { ...pkg.dependencies, ...pkg.devDependencies }) && !locked.some((k) => k.endsWith("node_modules/" + name)), name + " is gone from package.json and the lock file");
}
ok(!locked.some((k) => /node_modules\/@redis\//.test(k)), "the store's client left nothing behind in the lock file");
const hosting = json("hosting.json");
ok(Array.isArray(hosting.environmentNames) && hosting.environmentNames.length === 0, "the hosting record lists no setting", JSON.stringify(hosting.environmentNames));

const page = read("app/page.jsx");
const text = page.replace(/\s+/g, " ");
ok(text.includes("Identify which of nine AI system archetypes describes your product, and get a scoring card to keep."), "the sentence under the title is the approved one");
ok(/>AI Architecture Taxonomy<\/h1>/.test(page), "the page's title stays");
ok(/<ResultCard\b/.test(page) && /archetype\.name/.test(read("components/ResultCard.jsx")) && /archetype\.desc/.test(read("components/ResultCard.jsx")), "the page still names a visitor's archetype and describes it");
ok(/<DownloadButton\b/.test(page) && /Download scoring card/.test(read("components/DownloadButton.jsx")), "the page still offers the scoring card");
ok(/\{archetype && productName\.trim\(\) === "" && \(\s*<p[^>]*>Add a product name to download your card\.<\/p>\s*\)\}/.test(page) && text.split("Add a product name to download your card.").length === 2,
  "beside the greyed button, one line says to add a name, only while an archetype is found and the name is empty");
ok(/const hasScoredEntry = productName\.trim\(\)\.length > 0 && !!archetype;/.test(page) && /<DownloadButton\b[^>]*\sdisabled=\{!hasScoredEntry\}/.test(page) && /<button\b[^>]*\sdisabled=\{disabled\}/.test(read("components/DownloadButton.jsx")),
  "the button is off until there is a name and an archetype");
const card = read("components/ResultCard.jsx");
const none = (card.match(/if \(!archetype\) \{([\s\S]*?)\n  \}/) || [])[1] || "";
ok(none.replace(/\s+/g, " ").includes(">No archetype matches these layers yet. Choose every layer that is AI-Native in your product.</p>") && /border-hairline bg-panel/.test(none) && !/#E24B4A|\bred\b/i.test(none) && ![card, read("README.md")].some((t) => /configuration invalid/i.test(t)),
  "where no archetype matches, the ordinary panel says what to do, in the approved words, and nothing is called invalid");
ok(/maxLength=\{80\}|maxLength=\{MAX_NAME\}/.test(page), "the product name still stops at a set length");
const { ARCHETYPES } = await import("../lib/archetypes.js");
const names = new Set(Object.values(ARCHETYPES).map((a) => a.name));
ok(names.size === 9, "there are nine archetypes, as the sentence says", String(names.size));

const readme = read("README.md");
ok(readme.length > 0 && !/plotly|redis|community|3D|api\/entries/i.test(readme), "the README describes the site without the chart or a store");
ok(/chart-out-self-test\.mjs/.test((pkg.scripts || {}).prebuild || ""), "this test runs before every build");

console.log(bad ? "\nSELF-TEST FAILED." : "\nSelf-test passed.");
process.exit(bad);
