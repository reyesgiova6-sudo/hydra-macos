import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isNewerBuild, parseBuildNumber } from "./build-number.js";

describe("build number", () => {
  it("reads the number out of our release tags", () => {
    assert.equal(parseBuildNumber("macos-build-7"), 7);
    assert.equal(parseBuildNumber("macos-build-123"), 123);
  });

  it("ignores tags that are not ours", () => {
    assert.equal(parseBuildNumber("v4.4.1"), null);
    assert.equal(parseBuildNumber("macos-build-"), null);
    assert.equal(parseBuildNumber(undefined), null);
  });

  it("only offers an update when the remote build is higher", () => {
    assert.equal(isNewerBuild(8, 7), true);
    assert.equal(isNewerBuild(7, 7), false);
    assert.equal(isNewerBuild(6, 7), false);
  });

  it("stays quiet when either side is unknown", () => {
    assert.equal(isNewerBuild(null, 7), false);
    // 0 significa "build sin identificar"; nunca se sugiere actualizar.
    assert.equal(isNewerBuild(99, 0), false);
  });
});
