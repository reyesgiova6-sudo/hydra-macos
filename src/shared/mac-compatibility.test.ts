import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { describeMacCompatibility } from "./mac-compatibility.js";

describe("macOS compatibility", () => {
  it("calls a title with a listed macOS build native", () => {
    const result = describeMacCompatibility({
      shop: "steam",
      platforms: { windows: true, mac: true, linux: false },
      categories: [{ id: 1, description: "Multi-player" }],
    });

    assert.equal(result.verdict, "native");
    assert.equal(result.native, true);
    assert.equal(result.needsTranslationLayer, false);
    assert.deepEqual(result.reasons, [
      "mac_build_listed",
      "online_modes_listed",
    ]);
  });

  it("flags a Windows-only build as needing a translation layer", () => {
    const result = describeMacCompatibility({
      shop: "steam",
      platforms: { windows: true, mac: false, linux: false },
      categories: [
        { id: 1, description: "Multi-player" },
        { id: 36, description: "Online PvP" },
      ],
    });

    assert.equal(result.verdict, "translation-layer");
    assert.equal(result.needsTranslationLayer, true);
    assert.equal(result.onlineVerdict, "unverified");
    assert.deepEqual(result.onlineModes, ["Multi-player", "Online PvP"]);
  });

  it("stays unknown when the shop publishes no platform data", () => {
    const result = describeMacCompatibility({
      shop: "epic",
      platforms: null,
      categories: [{ id: 1, description: "Multi-player" }],
    });

    assert.equal(result.verdict, "unknown");
    assert.equal(result.native, null);
    assert.equal(result.needsTranslationLayer, false);
    assert.equal(result.onlineVerdict, "unknown");
  });

  it("treats an empty platform triple as missing data", () => {
    const result = describeMacCompatibility({ shop: "steam", platforms: {} });

    assert.equal(result.verdict, "unknown");
    assert.deepEqual(result.reasons, [
      "platform_data_unavailable",
      "no_online_modes_listed",
    ]);
  });

  it("does not count local split-screen play as online", () => {
    const result = describeMacCompatibility({
      shop: "steam",
      platforms: { windows: true, mac: true },
      categories: [
        { id: 24, description: "Shared/Split Screen" },
        { id: 39, description: "Shared/Split Screen Co-op" },
        { id: 49, description: "PvP" },
      ],
    });

    assert.equal(result.hasOnline, false);
    assert.deepEqual(result.onlineModes, []);
    assert.equal(result.onlineVerdict, "none");
  });

  it("counts online co-op and cross-platform play", () => {
    const result = describeMacCompatibility({
      shop: "steam",
      platforms: { mac: true },
      categories: [
        { id: 38, description: "Online Co-op" },
        { id: 27, description: "Cross-Platform Multiplayer" },
      ],
    });

    assert.equal(result.hasOnline, true);
    assert.deepEqual(result.onlineModes, [
      "Online Co-op",
      "Cross-Platform Multiplayer",
    ]);
  });

  it("falls back to category names when the shop sends no ids", () => {
    const result = describeMacCompatibility({
      shop: "launchbox",
      categories: [
        { description: "Multi-player" },
        { description: "Shared/Split Screen" },
      ],
    });

    assert.deepEqual(result.onlineModes, ["Multi-player"]);
    assert.equal(result.verdict, "unknown");
  });

  it("removes duplicate mode descriptions", () => {
    const result = describeMacCompatibility({
      shop: "steam",
      platforms: { mac: true },
      categories: [
        { id: 1, description: "Multi-player" },
        { id: 9, description: "Multi-player" },
      ],
    });

    assert.deepEqual(result.onlineModes, ["Multi-player"]);
  });

  it("ignores a blank category description", () => {
    const result = describeMacCompatibility({
      shop: "steam",
      platforms: { mac: true },
      categories: [{ id: 1, description: "   " }],
    });

    assert.deepEqual(result.onlineModes, []);
    assert.equal(result.hasOnline, false);
  });
});
