import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

/**
 * Ejecutar un `.exe` en macOS requiere una capa de traducción. Detectamos las
 * que se instalan de verdad y construimos el comando de cada una.
 *
 * Este módulo no importa servicios de Electron a propósito: así la detección y
 * la construcción de argumentos se prueban con `node --test` sin arrancar la app.
 *
 * Whisky no se incluye: no expone un CLI estable para lanzar un ejecutable
 * concreto, así que prometerlo sería mentir. Si está, el usuario abre el juego
 * desde su propia interfaz.
 */
export type MacTranslationLayerKind = "crossover" | "wine";

export interface MacTranslationLayer {
  kind: MacTranslationLayerKind;
  executable: string;
  label: string;
}

export interface MacLaunchResult {
  pid: number | null;
  layer: MacTranslationLayer;
}

/** `cxstart` es el lanzador que expone CrossOver dentro de su bundle. */
const CROSSOVER_CANDIDATES = [
  "/Applications/CrossOver.app/Contents/SharedSupport/CrossOver/bin/cxstart",
];

const WINE_CANDIDATES = [
  "/opt/homebrew/bin/wine64",
  "/usr/local/bin/wine64",
  "/opt/homebrew/bin/wine",
  "/usr/local/bin/wine",
];

export const detectMacTranslationLayer = (
  exists: (candidate: string) => boolean = fs.existsSync
): MacTranslationLayer | null => {
  const crossover = CROSSOVER_CANDIDATES.find((candidate) => exists(candidate));
  if (crossover) {
    return { kind: "crossover", executable: crossover, label: "CrossOver" };
  }

  const wine = WINE_CANDIDATES.find((candidate) => exists(candidate));
  if (wine) return { kind: "wine", executable: wine, label: "Wine" };

  return null;
};

/** Argumentos con los que cada capa abre un ejecutable de Windows. */
export const buildMacTranslationArgs = (
  layer: MacTranslationLayer,
  executablePath: string
): string[] => {
  switch (layer.kind) {
    case "crossover":
      // `--` separa las opciones de CrossOver del programa a ejecutar.
      return ["--", executablePath];
    case "wine":
      return [executablePath];
    default:
      return [executablePath];
  }
};

/**
 * Arranca el juego con la capa disponible. Devuelve `null` cuando no hay
 * ninguna instalada, para que el llamador pueda avisar en vez de fallar mudo.
 */
export const launchWindowsBinaryOnMac = (
  executablePath: string,
  detect: () => MacTranslationLayer | null = detectMacTranslationLayer
): MacLaunchResult | null => {
  const layer = detect();
  if (!layer) return null;

  const processRef = spawn(
    layer.executable,
    buildMacTranslationArgs(layer, executablePath),
    {
      detached: true,
      stdio: "ignore",
      cwd: path.dirname(executablePath),
    }
  );

  processRef.unref();

  return { pid: processRef.pid ?? null, layer };
};
