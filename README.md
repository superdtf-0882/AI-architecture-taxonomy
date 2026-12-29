# AI Architecture Taxonomy

A scoring and classification tool that names which of nine AI system archetypes describes a product, and gives the visitor a scoring card to download.

Everything runs in the visitor's browser: no login, no database, no endpoint. What a visitor types is not sent or stored.

## Stack

- Next.js (App Router)
- Tailwind CSS

## Local setup

```bash
npm install
npm run dev
```

## Deploying

```bash
npx vercel link     # one-time
npx vercel --prod
```

Or connect the GitHub repo in the Vercel dashboard for auto-deploy on push to `main`.

## Architecture rules

- **P-01:** The Dev layer is always `1` and cannot be deactivated (locked toggle).
- **P-02:** If Arch is activated, Engine is auto-activated with it (Arch implies Engine). An inline warning is shown for 3 seconds when this auto-activation happens.

## Scoring

- `stackDepth = dev + arch + engine` (1–3)
- `surfaceCoverage = feature + ui` (0–2)
- `binaryKey = "${dev}${arch}${engine}${feature}${ui}"` → looked up in `lib/archetypes.js`'s `ARCHETYPES` map

Not every binary combination has a defined archetype (e.g. `dev` alone, with nothing else active) — in that case the page says "No archetype matches these layers yet. Choose every layer that is AI-Native in your product." rather than guessing.

## Data files

- `lib/archetypes.js` — the nine archetype definitions, the five layers, and the three autonomy levels
