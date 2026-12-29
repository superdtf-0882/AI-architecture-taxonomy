"use client";

import { useState } from "react";
import LayerSelector from "@/components/LayerSelector";
import AutonomySelector from "@/components/AutonomySelector";
import ResultCard from "@/components/ResultCard";
import DownloadButton from "@/components/DownloadButton";
import { ARCHETYPES } from "@/lib/archetypes";

// The longest product name the scoring card takes.
const MAX_NAME = 80;
const INITIAL_LAYERS = { dev: 1, arch: 0, engine: 0, feature: 0, ui: 0 };

export default function Home() {
  const [productName, setProductName] = useState("");
  const [layers, setLayers] = useState(INITIAL_LAYERS);
  const [autonomy, setAutonomy] = useState(1);

  const binaryKey = `${layers.dev}${layers.arch}${layers.engine}${layers.feature}${layers.ui}`;
  const archetype = ARCHETYPES[binaryKey] || null;
  const stackDepth = layers.dev + layers.arch + layers.engine;
  const surfaceCoverage = layers.feature + layers.ui;

  const hasScoredEntry = productName.trim().length > 0 && !!archetype;

  return (
    <main className="relative z-10 max-w-5xl mx-auto px-6 py-16 flex-1 w-full">
      <header className="mb-10">
        <div className="text-xs font-mono uppercase tracking-[0.18em] text-dim mb-3">Taxonomy</div>
        <h1 className="font-display text-3xl md:text-4xl text-paper leading-snug mb-2">AI Architecture Taxonomy</h1>
        <p className="text-smoke text-[15px] leading-relaxed max-w-2xl">
          Identify which of nine AI system archetypes describes your product, and get a scoring card to keep.
        </p>
      </header>

      <div className="space-y-10">
        <section>
          <label htmlFor="productName" className="block text-xs font-mono uppercase tracking-wide text-dim mb-2">
            Product name
          </label>
          <input
            id="productName"
            type="text"
            maxLength={MAX_NAME}
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            placeholder="e.g. My AI Product"
            className="w-full max-w-md rounded-md border border-hairline bg-panel px-3 py-2 text-sm text-paper placeholder:text-dormant focus:outline-none focus:ring-2 focus:ring-brass/40 focus:border-brass"
          />
        </section>

        <section>
          <h2 className="text-xs font-mono uppercase tracking-wide text-dim mb-1.5">Architectural layers</h2>
          <p className="text-sm text-smoke mb-3">Are these layers AI-Native, or Legacy?</p>
          <LayerSelector layers={layers} onChange={setLayers} />
        </section>

        <section>
          <h2 className="text-xs font-mono uppercase tracking-wide text-dim mb-1.5">Autonomy level</h2>
          <p className="text-sm text-smoke mb-3">The balance between AI &amp; humans.</p>
          <AutonomySelector autonomy={autonomy} onChange={setAutonomy} />
        </section>

        <section>
          <ResultCard
            archetype={archetype}
            stackDepth={stackDepth}
            surfaceCoverage={surfaceCoverage}
            autonomy={autonomy}
          />
        </section>

        <section className="flex flex-wrap items-center gap-3">
          <DownloadButton
            productName={productName}
            layers={layers}
            autonomy={autonomy}
            archetype={archetype}
            scores={{ stackDepth, surfaceCoverage }}
            disabled={!hasScoredEntry}
          />
          {archetype && productName.trim() === "" && (
            <p className="text-sm text-dim">Add a product name to download your card.</p>
          )}
        </section>
      </div>

      <footer className="mt-16 pt-6 border-t border-hairline text-sm text-dim">
        A taxonomy by David Facer · davidfacer.com
      </footer>
    </main>
  );
}
