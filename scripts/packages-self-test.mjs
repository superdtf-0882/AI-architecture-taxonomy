// Self-test for this app's packages (OKF-TOGAF#284), on the pattern of davidfacer.com's (OKF-TOGAF#244).
//
// Offline, from package.json and package-lock.json, it checks that every package npm's audit flagged high or
// critical on 2026-12-16 sits at or past the version that closes its advisories, in every copy installed.
// It checks versions, not npm's live advisory list, so it never stops a build because an advisory was
// published overnight. The code gate reports new ones; who acts on them is the standing rule's to say.
// Run: node scripts/packages-self-test.mjs   (exit 1 on a failing case)
import fs from "node:fs";

const read = (p) => JSON.parse(fs.readFileSync(new URL("../" + p, import.meta.url), "utf8"));
let bad = 0;
const ok = (c, what, shown) => { console.log("  " + (c ? "PASS" : "FAIL") + "  " + what + (shown === undefined ? "" : "   " + shown)); if (!c) bad = 1; };
const parse = (v) => (String(v || "").match(/^(\d+)\.(\d+)\.(\d+)/) || []).slice(1).map(Number);
const cmp = (a, b) => { const x = parse(a), y = parse(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };

console.log("SELF-TEST -- this app's packages (OKF-TOGAF#284).\n");
const pkg = read("package.json");
const packages = read("package-lock.json").packages || {};
ok(Object.keys(packages).length > 0, "the lock file is read");
const copies = (name) => Object.entries(packages).filter(([k]) => k === "node_modules/" + name || k.endsWith("/node_modules/" + name)).map(([, v]) => v.version);

// The floor for each major line installed; a later major line passes.
const FLOORS = {
  next: ["16.4.1"],
  sharp: ["0.35.5"],
  nanoid: ["3.3.18"],
  postcss: ["8.5.23"],
  "source-map-js": ["1.2.2"],
  "js-yaml": ["4.3.2"],
  "cross-spawn": ["7.1.1"],
  browserslist: ["4.28.7"],
  zod: ["4.6.6"],
  "brace-expansion": ["1.1.21", "5.0.12"],
};
const passes = (v, floors) => {
  if (parse(v).length !== 3) return false;
  const same = floors.find((f) => parse(f)[0] === parse(v)[0]);
  return same ? cmp(v, same) >= 0 : parse(v)[0] > Math.max(...floors.map((f) => parse(f)[0]));
};
for (const [name, floors] of Object.entries(FLOORS)) {
  const c = copies(name);
  ok(c.every((v) => passes(v, floors)), `every ${name} at ${floors.join(" or ")} or later`, c.join(" ") || "absent");
}

const next = (packages["node_modules/next"] || {}).version;
ok(/^\d+\.\d+\.\d+$/.test(pkg.dependencies.next) && pkg.dependencies.next === next, "package.json pins Next.js exactly, at the version installed", pkg.dependencies.next);
ok(pkg.devDependencies["eslint-config-next"] === next, "its lint config moved with it", pkg.devDependencies["eslint-config-next"]);
ok(/packages-self-test\.mjs/.test(pkg.scripts.prebuild || ""), "this test runs before every build");

console.log(bad ? "\nSELF-TEST FAILED." : "\nSelf-test passed.");
process.exit(bad);
