import { ARCHETYPES } from "./archetypes.js";

// The longest product name the community chart keeps. The page's name box stops at the same length.
export const MAX_NAME = 80;

const NAMES = new Set(Object.values(ARCHETYPES).map((a) => a.name));
const whole = (n, low, high) => Number.isInteger(n) && n >= low && n <= high;

// A visitor's entry, checked before it is stored and shown to everyone.
// Gives { entry } with only the fields the chart uses, or { error } saying what is wrong.
export function checkEntry(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { error: "Invalid JSON body" };
  const { stackDepth, surfaceCoverage, autonomy, archetype } = body;
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) return { error: "name is required" };
  if (name.length > MAX_NAME) return { error: `name must be ${MAX_NAME} characters or fewer` };
  if (!whole(stackDepth, 1, 3)) return { error: "stackDepth must be 1, 2 or 3" };
  if (!whole(surfaceCoverage, 0, 2)) return { error: "surfaceCoverage must be 0, 1 or 2" };
  if (!whole(autonomy, 1, 3)) return { error: "autonomy must be 1, 2 or 3" };
  if (!NAMES.has(archetype)) return { error: "archetype must be one of the nine" };
  return { entry: { name, stackDepth, surfaceCoverage, autonomy, archetype } };
}
