import { execFile, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { promisify } from "node:util";

import { app, dialog } from "electron";

import { logger } from "../services/logger";
import {
  buildBottleCreateArgs,
  buildBottleRendererArgs,
  buildEngineAcceptArgs,
  buildEngineInstallArgs,
  buildRunArgs,
  HIGHBALL_BOTTLE_NAME,
  isRosettaInstalled,
} from "./mac-highball-args";

const execFileAsync = promisify(execFile);

const SETUP_TIMEOUT_MS = 60 * 60_000;

const readyMarker = () => path.join(app.getPath("userData"), "highball-ready.json");

export const highballBundleDir = () => path.join(process.resourcesPath, "highball");

export const highballBinary = () => path.join(highballBundleDir(), "highball");

export const isHighballAvailable = (): boolean =>
  process.platform === "darwin" &&
  process.arch === "arm64" &&
  fs.existsSync(highballBinary());

interface ReadyState {
  bottle: string;
  engineId: string | null;
  d3dMetal: boolean;
  completedAt: number;
}

const readReady = (): ReadyState | null => {
  try {
    return JSON.parse(fs.readFileSync(readyMarker(), "utf8")) as ReadyState;
  } catch {
    return null;
  }
};

const writeReady = (state: ReadyState) => {
  fs.writeFileSync(readyMarker(), JSON.stringify(state));
};

const runHighball = (args: string[], timeout: number) =>
  execFileAsync(highballBinary(), args, { timeout, maxBuffer: 16 * 1024 * 1024 });

/** `highball engine install` imprime el id del motor; es lo que acepta `engine accept`. */
export const parseEngineId = (output: string): string | null => {
  const lines = output
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  for (const line of lines.reverse()) {
    const token = line.split(/\s+/).find((part) => /^[a-z0-9][a-z0-9.-]*$/i.test(part));
    if (token && /\d/.test(token)) return token;
  }

  return null;
};

const describeFailure = (step: string, error: unknown): string => {
  const stderr =
    typeof error === "object" && error !== null && "stderr" in error
      ? String((error as { stderr?: unknown }).stderr ?? "")
      : "";
  const message = error instanceof Error ? error.message : String(error);
  const tail = stderr.trim().split("\n").slice(-6).join("\n");

  return tail ? `${step}: ${message}\n\n${tail}` : `${step}: ${message}`;
};

/**
 * Prepara el entorno la primera vez. Cada paso se etiqueta, así que un fallo
 * dice *cuál* falló en vez de dejar solo un log.
 */
export const ensureHighballReady = async (): Promise<boolean> => {
  const existing = readReady();
  if (existing) return true;

  if (!isRosettaInstalled(fs.existsSync)) {
    await dialog.showMessageBox({
      type: "info",
      message: "Hace falta Rosetta 2",
      detail:
        "Los juegos de Windows en Apple Silicon necesitan Rosetta 2. Instálalo con:\n\n" +
        "softwareupdate --install-rosetta --agree-to-license\n\ny vuelve a pulsar Jugar.",
    });
    return false;
  }

  const confirm = await dialog.showMessageBox({
    type: "question",
    buttons: ["Preparar", "Cancelar"],
    defaultId: 0,
    cancelId: 1,
    message: "¿Preparar el entorno para juegos de Windows?",
    detail:
      "Hidra descargará un motor de compatibilidad (unos 280 MB, verificado por " +
      "SHA-256) y creará un entorno propio. Solo se hace una vez.",
  });
  if (confirm.response !== 0) return false;

  let step = "instalación del motor";
  try {
    const manifest = path.join(highballBundleDir(), "engine-manifest.json");
    const install = await runHighball(buildEngineInstallArgs(manifest), SETUP_TIMEOUT_MS);
    const engineId = parseEngineId(install.stdout ?? "");
    logger.info("Highball: motor instalado", { engineId });

    // D3DMetal es el renderer más rápido, pero Apple exige aceptar su licencia
    // antes de usarlo. Sin este paso el juego corre en el renderer de reserva.
    let d3dMetal = false;
    if (engineId) {
      step = "aceptación de la licencia de D3DMetal";
      try {
        await runHighball(buildEngineAcceptArgs(engineId), SETUP_TIMEOUT_MS);
        d3dMetal = true;
      } catch (licenseError) {
        logger.warn("Highball: D3DMetal no se pudo habilitar", licenseError);
      }
    }

    step = "creación del entorno";
    await runHighball(buildBottleCreateArgs(HIGHBALL_BOTTLE_NAME), SETUP_TIMEOUT_MS);

    // No se fija un renderer global: la base de Highball indica cuál funciona
    // con cada juego (PEAK, por ejemplo, se queda en blanco con DXMT/D3DMetal y
    // necesita DXVK). El renderer se aplica al lanzar, no al preparar.
    writeReady({
      bottle: HIGHBALL_BOTTLE_NAME,
      engineId,
      d3dMetal,
      completedAt: Date.now(),
    });

    await dialog.showMessageBox({
      type: "info",
      message: "Entorno listo.",
      detail:
        "Cada juego usará el renderer que su ficha indique: es lo que evita " +
        "ventanas en blanco como la de PEAK con DXMT. Puedes cambiarlo desde " +
        "Highball si quieres probar otro.",
    });

    return true;
  } catch (error) {
    logger.error(`Highball: falló la ${step}`, error);
    await dialog.showMessageBox({
      type: "error",
      message: `No se pudo completar la ${step}.`,
      detail: describeFailure(step, error),
    });
    return false;
  }
};

/** Estado del entorno para mostrarlo en la interfaz. */
export const highballState = (): (ReadyState & { ready: true }) | null => {
  const state = readReady();
  return state ? { ...state, ready: true } : null;
};

export const launchWithHighball = async (
  executablePath: string,
  renderer?: string | null
): Promise<number | null> => {
  // El renderer del juego manda: la base pública documenta cuál funciona y cuál
  // deja la ventana en blanco. Se aplica justo antes de arrancar.
  if (renderer) {
    try {
      await runHighball(
        buildBottleRendererArgs(HIGHBALL_BOTTLE_NAME, renderer),
        30_000
      );
    } catch (error) {
      logger.warn("Highball: no se pudo aplicar el renderer del juego", {
        renderer,
        error,
      });
    }
  }

  const processRef = spawn(
    highballBinary(),
    buildRunArgs(HIGHBALL_BOTTLE_NAME, executablePath),
    { detached: true, stdio: "ignore", cwd: path.dirname(executablePath) }
  );

  processRef.on("error", (error) => {
    logger.error("Highball: no se pudo lanzar el juego", error);
  });

  processRef.unref();
  return processRef.pid ?? null;
};
