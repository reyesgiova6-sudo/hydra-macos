import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  isMacRuntimeInstalled,
  MAC_RUNTIME_OPTIONS,
} from "./mac-runtime-options.js";

describe("macOS runtime options", () => {
  it("does not offer Whisky, which is archived", () => {
    assert.equal(
      MAC_RUNTIME_OPTIONS.some((option) => option.label.toLowerCase().includes("whisky")),
      false
    );
  });

  it("does not offer a wine cask that Homebrew disabled", () => {
    const commands = MAC_RUNTIME_OPTIONS.map((option) => option.installCommand ?? "");
    assert.equal(commands.some((command) => command.includes("wine")), false);
  });

  it("never installs paid software silently", () => {
    const crossover = MAC_RUNTIME_OPTIONS[0];
    assert.equal(crossover.id, "crossover");
    assert.equal(crossover.installCommand, null);
  });

  it("detects an installed CrossOver by its bundle", () => {
    assert.equal(
      isMacRuntimeInstalled(MAC_RUNTIME_OPTIONS[0], (path) => path === "/Applications/CrossOver.app"),
      true
    );
    assert.equal(isMacRuntimeInstalled(MAC_RUNTIME_OPTIONS[0], () => false), false);
  });
});
