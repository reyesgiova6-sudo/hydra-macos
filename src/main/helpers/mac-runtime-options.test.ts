import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  isMacRuntimeInstalled,
  MAC_RUNTIME_OPTIONS,
} from "./mac-runtime-options.js";

describe("macOS runtime options", () => {
  it("never offers the disabled wine-stable cask", () => {
    const commands = MAC_RUNTIME_OPTIONS.map((option) => option.installCommand ?? "");
    assert.equal(commands.some((command) => command.includes("wine")), false);
  });

  it("only auto-installs what Homebrew can install", () => {
    const whisky = MAC_RUNTIME_OPTIONS.find((option) => option.id === "whisky");
    assert.equal(whisky?.installCommand, "brew install --cask whisky");

    // CrossOver es de pago: se abre su página, nunca se instala en silencio.
    const crossover = MAC_RUNTIME_OPTIONS.find((option) => option.id === "crossover");
    assert.equal(crossover?.installCommand, null);
  });

  it("detects an installed runtime by its app bundle", () => {
    const whisky = MAC_RUNTIME_OPTIONS.find((option) => option.id === "whisky")!;

    assert.equal(
      isMacRuntimeInstalled(whisky, (path) => path === "/Applications/Whisky.app"),
      true
    );
    assert.equal(isMacRuntimeInstalled(whisky, () => false), false);
  });
});
