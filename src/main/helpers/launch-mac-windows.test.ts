import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  buildMacTranslationArgs,
  detectMacTranslationLayer,
  launchWindowsBinaryOnMac,
} from "./launch-mac-windows.js";

const CROSSOVER =
  "/Applications/CrossOver.app/Contents/SharedSupport/CrossOver/bin/cxstart";

describe("macOS translation layer", () => {
  it("prefers CrossOver over Wine", () => {
    const layer = detectMacTranslationLayer(
      (candidate) =>
        candidate === CROSSOVER || candidate === "/opt/homebrew/bin/wine64"
    );

    assert.equal(layer?.kind, "crossover");
    assert.equal(layer?.label, "CrossOver");
  });

  it("falls back to a Homebrew wine", () => {
    const layer = detectMacTranslationLayer(
      (candidate) => candidate === "/opt/homebrew/bin/wine64"
    );

    assert.equal(layer?.kind, "wine");
  });

  it("reports nothing when no layer is installed", () => {
    assert.equal(detectMacTranslationLayer(() => false), null);
  });

  it("separates CrossOver options from the program", () => {
    const layer = detectMacTranslationLayer(
      (candidate) => candidate === CROSSOVER
    );

    assert.deepEqual(
      buildMacTranslationArgs(layer!, "/Users/me/Games/PEAK/PEAK.exe"),
      ["--", "/Users/me/Games/PEAK/PEAK.exe"]
    );
  });

  it("passes the executable straight to wine", () => {
    const args = buildMacTranslationArgs(
      { kind: "wine", executable: "/opt/homebrew/bin/wine64", label: "Wine" },
      "/Users/me/Games/PEAK/PEAK.exe"
    );

    assert.deepEqual(args, ["/Users/me/Games/PEAK/PEAK.exe"]);
  });

  it("does not start anything when there is no layer", () => {
    assert.equal(launchWindowsBinaryOnMac("/tmp/PEAK.exe", () => null), null);
  });
});
