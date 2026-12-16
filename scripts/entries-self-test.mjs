// Self-test for what the community chart accepts (OKF-TOGAF#284): /api/entries stores a visitor's entry and
// shows it to everyone, so each field is checked before it is stored. Offline: no Redis, no server.
// Run: node scripts/entries-self-test.mjs   (exit 1 on a failing case)
import fs from "node:fs";
import { ARCHETYPES } from "../lib/archetypes.js";

let bad = 0;
const ok = (c, what, shown) => { console.log("  " + (c ? "PASS" : "FAIL") + "  " + what + (shown === undefined ? "" : "   " + JSON.stringify(shown))); if (!c) bad = 1; };
console.log("SELF-TEST -- what the community chart accepts (OKF-TOGAF#284).\n");

let checkEntry = null, MAX_NAME = 0;
try { ({ checkEntry, MAX_NAME } = await import("../lib/entries.js")); } catch { /* reported below */ }
ok(typeof checkEntry === "function" && MAX_NAME > 0, "lib/entries.js gives the check and the longest name");

const good = { name: "My AI Product", stackDepth: 3, surfaceCoverage: 2, autonomy: 1, archetype: "AI-Native System" };
const run = (change) => { try { return checkEntry({ ...good, ...change }); } catch (e) { return { threw: e.message }; } };
const refused = (r) => !!r && typeof r.error === "string" && !r.entry;

ok(JSON.stringify(run({}).entry) === JSON.stringify(good), "an entry as the page sends it is accepted, unchanged", run({}));
for (const a of Object.values(ARCHETYPES)) if (!run({ archetype: a.name }).entry) ok(false, "every archetype on the page is accepted", a.name);
ok(run({ name: "  Padded  " }).entry?.name === "Padded", "spaces around a name are dropped");
ok(run({ name: "x".repeat(MAX_NAME) }).entry?.name.length === MAX_NAME, "a name at the limit is accepted", MAX_NAME);
ok(refused(run({ name: "x".repeat(MAX_NAME + 1) })), "a longer name is refused");
for (const name of [undefined, "", "   ", 7, {}, ["a"], true]) ok(refused(run({ name })), "a name that isn't text, or is blank, is refused", name === undefined ? "missing" : name);
ok(refused(run({ archetype: "Anything a visitor types" })), "an archetype that isn't one of the nine is refused");
ok(refused(run({ archetype: { name: "AI-Native System" } })), "an archetype that isn't text is refused");
for (const [k, v] of [["stackDepth", 0], ["stackDepth", 4], ["stackDepth", 1.5], ["stackDepth", "2"], ["surfaceCoverage", -1], ["surfaceCoverage", 3], ["surfaceCoverage", 0.5], ["autonomy", 0], ["autonomy", 4], ["autonomy", NaN]]) ok(refused(run({ [k]: v })), k + " outside its whole-number range is refused", String(v));
ok(!("extra" in (run({ extra: "x" }).entry || { extra: 1 })), "a field the chart doesn't use is dropped");
for (const body of [null, undefined, "text", 5, []]) { let r; try { r = checkEntry(body); } catch (e) { r = { threw: e.message }; } ok(refused(r), "a body that isn't an entry is refused, without an error", body === undefined ? "missing" : body); }

const route = fs.readFileSync(new URL("../app/api/entries/route.js", import.meta.url), "utf8");
ok(/checkEntry\(/.test(route), "the endpoint uses the check");
const page = fs.readFileSync(new URL("../app/page.jsx", import.meta.url), "utf8");
ok(/maxLength=\{MAX_NAME\}/.test(page), "the page's name box stops at the same limit");
const pkg = JSON.parse(fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"));
ok(/entries-self-test\.mjs/.test(pkg.scripts.prebuild || ""), "this test runs before every build");

console.log(bad ? "\nSELF-TEST FAILED." : "\nSelf-test passed.");
process.exit(bad);
