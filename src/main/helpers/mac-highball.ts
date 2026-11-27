import { execFile, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { promisify } from "node:util";

import { app, dialog } from "electron";

import { logger } from "../services/logger";
import {
  buildBottleCreateArgs,
  buildEngineInstallArgs,
  buildRunArgs,
  HIGHBALL_BOTTLE_NAME,
  isRosettaInstalled,
} from "./mac-highball-args";

const execFileAsync = promisify(execFile);

/** La primera instalación descarga un motor de cientos de MB y crea una botella. */
const SETUP_TIMEOUT_MS = 60 * 60_000;

const readyMarker = () => path.join(app.getPath("userData"), "highball-ready.json");

/** CLI y manifiesto viajan dentro de la app; ver scripts de CI. */
export const highballBundleDir = () =>
  path.join(process.resourcesPath, "highball");

export const highballBinary = () => path.join(highballBundleDir(), "highball");

export const isHighballAvailable = (): boolean =>
  process.platform === "darwin" &&
  process.arch === "arm64" &&
  fs.existsSync(highballBinary());

const isSetupDone = (): boolean => fs.existsSync(readyMarker());

const markSetupDone = () => {
  fs.writeFileSync(
    readyMarker(),
    JSON.stringify({ bottle: HIGHBALL_BOTTLE_NAME, completedAt: Date.now() })
  );
};

const runHighball = (args: string[], timeout: number) =>
  execFileAsync(highballBinary(), args, {
    timeout,
    maxBuffer: 16 * 1024 * 1024,
  });

/**
 * Prepara el entorno la primera vez, pidiendo confirmación antes de descargar.
 * Devuelve `true` cuando la botella está lista para jugar.
 */
export const ensureHighballReady = async (): Promise<boolean> => {
  if (isSetupDone()) return true;

  if (!isRosettaInstalled(fs.existsSync)) {
    await dialog.showMessageBox({
      type: "info",
      message: "Hace falta Rosetta 2",
      detail:
        "Los juegos de Windows en Apple Silicon necesitan Rosetta 2. Instálalo " +
        "desde Terminal con: softwareupdate --install-rosetta --agree-to-license " +
        "y vuelve a pulsar Jugar.",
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
      "suma SHA-256) y creará un entorno propio en tu Mac. Solo se hace una vez.",
  });
  if (confirm.response !== 0) return false;

  try {
    const manifest = path.join(highballBundleDir(), "engine-manifest.json");
    logger.info("Highball: instalando el motor");
    await runHighball(buildEngineInstallArgs(manifest), SETUP_TIMEOUT_MS);

    logger.info("Highball: creando la botella");
    await runHighball(buildBottleCreateArgs(HIGHBALL_BOTTLE_NAME), SETUP_TIMEOUT_MS);

    markSetupDone();
    return true;
  } catch (error) {
    logger.error("Highball: la preparación falló", error);
    await dialog.showMessageBox({
      type: "error",
      message: "No se pudo preparar el entorno.",
      detail:
        "Revisa tu conexión y vuelve a intentarlo. Si sigue fallando, el registro " +
        "de Hidra tiene el detalle.",
    });
    return false;
  }
};

/**
 * Lanza un `.exe` en la botella de Hidra. `highball run` se queda abierto
 * mientras dura el juego, así que se arranca separado y se deja correr.
 */
export const launchWithHighball = (executablePath: string): number | null => {
  const processRef = spawn(
    highballBinary(),
    buildRunArgs(HIGHBALL_BOTTLE_NAME, executablePath),
    {
      detached: true,
      stdio: "ignore",
      cwd: path.dirname(executablePath),
    }
  );

  processRef.on("error", (error) => {
    logger.error("Highball: no se pudo lanzar el juego", error);
  });

  processRef.unref();
  return processRef.pid ?? null;
};
