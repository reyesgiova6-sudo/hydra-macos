import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  buildBottleCreateArgs,
  buildBottleRendererArgs,
  buildEngineAcceptArgs,
  buildEngineInstallArgs,
  buildRunArgs,
  D3DMETAL_LICENSE_ID,
  HIGHBALL_BOTTLE_NAME,
  isRosettaInstalled,
  ROSETTA_RUNTIME_PATH,
} from "./mac-highball-args.js";

describe("highball command lines", () => {
  it("installs an engine from a manifest path", () => {
    assert.deepEqual(
      buildEngineInstallArgs("/App/Resources/highball/engine-manifest.json"),
      ["engine", "install", "/App/Resources/highball/engine-manifest.json"]
    );
  });

  it("accepts Apple's license for a named engine", () => {
    assert.deepEqual(buildEngineAcceptArgs("arm64-wine11.18-r5"), [
      "engine",
      "accept",
      "arm64-wine11.18-r5",
      D3DMETAL_LICENSE_ID,
    ]);
  });

  it("creates a bottle with or without a recipe", () => {
    assert.deepEqual(buildBottleCreateArgs(HIGHBALL_BOTTLE_NAME), [
      "bottle",
      "create",
      "hidra",
    ]);
    assert.deepEqual(buildBottleCreateArgs("hidra", "steam"), [
      "bottle",
      "create",
      "hidra",
      "--recipe",
      "steam",
    ]);
  });

  it("sets the renderer on an existing bottle", () => {
    assert.deepEqual(buildBottleRendererArgs("hidra", "d3dmetal"), [
      "bottle",
      "set",
      "hidra",
      "renderer",
      "d3dmetal",
    ]);
  });

  it("runs a Windows executable by its Unix path", () => {
    assert.deepEqual(buildRunArgs("hidra", "/Users/me/Games/PEAK/PEAK.exe"), [
      "run",
      "hidra",
      "/Users/me/Games/PEAK/PEAK.exe",
    ]);
  });

  it("never passes the executable through a shell string", () => {
    const args = buildRunArgs("hidra", "/Games/a b; rm -rf ~/x.exe");
    assert.equal(args.length, 3);
    assert.equal(args[2], "/Games/a b; rm -rf ~/x.exe");
  });
});

describe("rosetta detection", () => {
  it("looks for the Rosetta runtime path", () => {
    assert.equal(isRosettaInstalled((path) => path === ROSETTA_RUNTIME_PATH), true);
    assert.equal(isRosettaInstalled(() => false), false);
  });
});
