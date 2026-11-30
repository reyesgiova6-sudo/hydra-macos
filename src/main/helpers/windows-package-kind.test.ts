import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { detectWindowsPackageKind } from "./windows-package-kind.js";

const existsIn = (...names: string[]) => (candidate: string) =>
  names.some((name) => candidate.endsWith(name));

describe("windows package kind", () => {
  it("recognises a Microsoft Store / GDK build", () => {
    assert.equal(
      detectWindowsPackageKind("/games/PEAK", existsIn("MicrosoftGame.config")),
      "gdk"
    );
    assert.equal(
      detectWindowsPackageKind("/games/PEAK", existsIn("MSIXVC")),
      "gdk"
    );
  });

  it("recognises a Steam build", () => {
    assert.equal(
      detectWindowsPackageKind("/games/PEAK", existsIn("steam_api64.dll")),
      "steam"
    );
  });

  it("reports unknown when nothing identifies the store", () => {
    assert.equal(detectWindowsPackageKind("/games/PEAK", () => false), "unknown");
  });

  it("prefers GDK when both markers appear", () => {
    assert.equal(
      detectWindowsPackageKind(
        "/games/PEAK",
        existsIn("MicrosoftGame.config", "steam_api64.dll")
      ),
      "gdk"
    );
  });
});
