import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  rankWindowsExecutableCandidates,
  type ExecutableCandidate,
} from "./windows-executable-fallback.js";

const candidate = (
  relativePath: string,
  size: number,
  depth = 0
): ExecutableCandidate => ({
  path: `/games/${relativePath}`,
  relativePath,
  size,
  depth,
});

const MB = 1024 * 1024;

describe("windows executable fallback", () => {
  it("picks the executable named after the game", () => {
    const chosen = rankWindowsExecutableCandidates(
      [
        candidate("UnityCrashHandler64.exe", 2 * MB),
        candidate("PEAK.exe", 80 * MB),
        candidate("unins000.exe", 1 * MB),
      ],
      "PEAK"
    );

    assert.equal(chosen, "/games/PEAK.exe");
  });

  it("ignores installers and redistributables", () => {
    const chosen = rankWindowsExecutableCandidates(
      [
        candidate("vcredist_x64.exe", 15 * MB),
        candidate("DXSETUP.exe", 1 * MB),
        candidate("unins000.exe", 1 * MB),
        candidate("Game/Binaries/Win64/Game-Win64-Shipping.exe", 120 * MB, 2),
      ],
      "Some Game"
    );

    assert.equal(
      chosen,
      "/games/Game/Binaries/Win64/Game-Win64-Shipping.exe"
    );
  });

  it("prefers the shallowest candidate when names do not help", () => {
    const chosen = rankWindowsExecutableCandidates(
      [
        candidate("Deep/Nested/Folder/player.exe", 50 * MB, 3),
        candidate("player.exe", 50 * MB, 0),
      ],
      "Unknown Title"
    );

    assert.equal(chosen, "/games/player.exe");
  });

  it("rejects tiny stubs", () => {
    const chosen = rankWindowsExecutableCandidates(
      [candidate("launcher.exe", 4096)],
      "PEAK"
    );

    assert.equal(chosen, null);
  });

  it("returns nothing when every candidate is noise", () => {
    const chosen = rankWindowsExecutableCandidates(
      [
        candidate("unins000.exe", 1 * MB),
        candidate("vcredist_x64.exe", 15 * MB),
      ],
      "PEAK"
    );

    assert.equal(chosen, null);
  });
});
