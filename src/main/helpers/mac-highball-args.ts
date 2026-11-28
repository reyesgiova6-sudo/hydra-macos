/**
 * Comandos del CLI de Highball (github.com/gauthierpiarrette/highball, GPL-3.0),
 * fijado a un commit concreto. Verificados contra su código fuente:
 *
 *   highball engine install <manifest.json>
 *   highball engine accept <id> apple-gptk-license-2023-08-17   (opcional, D3DMetal)
 *   highball bottle create <nombre> [--recipe <id|ruta>]
 *   highball run <botella> <programa>      (programa: ruta Unix a un .exe)
 *
 * Este módulo solo construye argumentos. No ejecuta nada, así que se prueba sin macOS.
 */

export const HIGHBALL_BOTTLE_NAME = "hidra";

/** Licencia de D3DMetal, la que Apple exige aceptar antes de usarla. */
export const D3DMETAL_LICENSE_ID = "apple-gptk-license-2023-08-17";

export const buildEngineInstallArgs = (manifestPath: string): string[] => [
  "engine",
  "install",
  manifestPath,
];

export const buildEngineAcceptArgs = (engineId: string): string[] => [
  "engine",
  "accept",
  engineId,
  D3DMETAL_LICENSE_ID,
];

export const buildBottleCreateArgs = (name: string, recipe?: string): string[] =>
  recipe ? ["bottle", "create", name, "--recipe", recipe] : ["bottle", "create", name];

/** `highball bottle set <botella> renderer <wined3d|dxmt|d3dmetal|dxvk>` */
export const buildBottleRendererArgs = (name: string, renderer: string): string[] => [
  "bottle",
  "set",
  name,
  "renderer",
  renderer,
];

export const buildRunArgs = (bottle: string, executablePath: string): string[] => [
  "run",
  bottle,
  executablePath,
];

/** Rosetta 2 es necesaria para el motor x86_64 que usa Highball en Apple Silicon. */
export const ROSETTA_RUNTIME_PATH = "/Library/Apple/usr/share/rosetta/rosetta";

export const isRosettaInstalled = (exists: (path: string) => boolean): boolean =>
  exists(ROSETTA_RUNTIME_PATH);
