import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { highballSlug, toMacGameVerdict } from "./mac-compat-db.js";

describe("highball slug", () => {
  it("matches the file names the database actually uses", () => {
    assert.equal(highballSlug("Baldur's Gate 3"), "baldur-s-gate-3");
    assert.equal(
      highballSlug("18 Wheels of Steel: Extreme Trucker"),
      "18-wheels-of-steel-extreme-trucker"
    );
    assert.equal(highballSlug("PEAK"), "peak");
    assert.equal(highballSlug("Hades II"), "hades-ii");
  });

  it("drops accents instead of turning them into separators", () => {
    assert.equal(highballSlug("Pokémon Legends"), "pokemon-legends");
  });

  it("collapses punctuation and never leaves dangling separators", () => {
    assert.equal(highballSlug("  !Hello --- World!  "), "hello-world");
  });
});

describe("compact verdict", () => {
  it("keeps the fields the UI renders", () => {
    assert.deepEqual(
      toMacGameVerdict({
        status: "community",
        renderer: "d3dmetal",
        nativeMac: { available: true, note: "Native Apple Silicon build" },
        knownIssues: [{ symptom: "Picture stretches" }, { symptom: "other" }],
      }),
      {
        status: "community",
        renderer: "d3dmetal",
        nativeMac: true,
        nativeMacNote: "Native Apple Silicon build",
        firstKnownIssue: "Picture stretches",
      }
    );
  });

  it("survives an entry with no extra data", () => {
    assert.deepEqual(toMacGameVerdict({}), {
      status: null,
      renderer: null,
      nativeMac: false,
      nativeMacNote: null,
      firstKnownIssue: null,
    });
  });
});
