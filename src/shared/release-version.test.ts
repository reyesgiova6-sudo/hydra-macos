import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  isNewerRelease,
  parseReleaseTag,
  parseVersion,
  releaseTagFor,
} from "./release-version.js";

describe("release version", () => {
  it("reads our release tags", () => {
    assert.deepEqual(parseReleaseTag("hidra-v0.2.0"), { major: 0, minor: 2, patch: 0 });
    assert.deepEqual(parseReleaseTag("hidra-v10.11.12"), { major: 10, minor: 11, patch: 12 });
  });

  it("ignores tags that are not ours, including the old build tags", () => {
    assert.equal(parseReleaseTag("macos-build-9"), null);
    assert.equal(parseReleaseTag("v4.4.1"), null);
    assert.equal(parseReleaseTag("hidra-v0.2"), null);
    assert.equal(parseReleaseTag(undefined), null);
  });

  it("reads the version the app was built with", () => {
    assert.deepEqual(parseVersion("0.2.0"), { major: 0, minor: 2, patch: 0 });
    assert.equal(parseVersion("0.2.0-beta"), null);
    assert.equal(parseVersion(""), null);
  });

  it("builds the tag from the version", () => {
    assert.equal(releaseTagFor("0.2.0"), "hidra-v0.2.0");
  });

  it("offers only strictly newer releases", () => {
    const v = (s: string) => parseVersion(s);
    assert.equal(isNewerRelease(v("0.3.0"), v("0.2.0")), true);
    assert.equal(isNewerRelease(v("0.2.1"), v("0.2.0")), true);
    assert.equal(isNewerRelease(v("0.2.0"), v("0.2.0")), false);
    assert.equal(isNewerRelease(v("0.1.9"), v("0.2.0")), false);
  });

  it("stays quiet when either side is unknown", () => {
    assert.equal(isNewerRelease(null, parseVersion("0.2.0")), false);
    assert.equal(isNewerRelease(parseVersion("9.0.0"), null), false);
  });
});
