import { execFile } from "node:child_process";
import fs from "node:fs";
import { promisify } from "node:util";

import { dialog } from "electron";

import { logger } from "../services/logger";
import { isMacRuntimeInstalled, MAC_RUNTIME_OPTIONS } from "./mac-runtime-options";

const execFileAsync = promisify(execFile);

/** Homebrew tarda en descargar un cask grande; el tiempo es generoso a propósito. */
const INSTALL_TIMEOUT_MS = 15 * 60_000;
const BREW_CANDIDATES = ["/opt/homebrew/bin/brew", "/usr/local/bin/brew"];

const findBrew = (): string | null =>
  BREW_CANDIDATES.find((candidate) => fs.existsSync(candidate)) ?? null;

/**
 * Instala Whisky solo si el usuario lo confirma en un diálogo, y nunca se
 * ejecuta sin esa confirmación. Usa `execFile` con argumentos separados, nunca
 * una cadena de shell, para que nada del entorno pueda colarse en el comando.
 */
export const installWhiskyWithBrew = async (): Promise<boolean> => {
  const whisky = MAC_RUNTIME_OPTIONS.find((option) => option.id === "whisky");
  if (!whisky?.installCommand) return false;

  if (isMacRuntimeInstalled(whisky, fs.existsSync)) {
    await dialog.showMessageBox({
      type: "info",
      message: "Whisky ya está instalado.",
      detail: "Vuelve a pulsar Jugar. Si el juego no abre, ábrelo desde Whisky.",
    });
    return true;
  }

  const brew = findBrew();
  if (!brew) {
    await dialog.showMessageBox({
      type: "warning",
      message: "Homebrew no está instalado.",
      detail:
        "Whisky se instala con Homebrew. Instala Homebrew desde https://brew.sh " +
        "y vuelve a intentarlo, o descarga Whisky desde https://getwhisky.app.",
    });
    return false;
  }

  const confirm = await dialog.showMessageBox({
    type: "question",
    buttons: ["Instalar", "Cancelar"],
    defaultId: 0,
    cancelId: 1,
    message: "¿Instalar Whisky con Homebrew?",
    detail: `Se ejecutará: ${whisky.installCommand}\nPuede tardar unos minutos y descargar unos 100 MB.`,
  });
  if (confirm.response !== 0) return false;

  try {
    await execFileAsync(brew, ["install", "--cask", "whisky"], {
      timeout: INSTALL_TIMEOUT_MS,
      maxBuffer: 4 * 1024 * 1024,
    });
    logger.info("Whisky instalado con Homebrew");
    return true;
  } catch (error) {
    logger.error("No se pudo instalar Whisky con Homebrew", error);
    await dialog.showMessageBox({
      type: "error",
      message: "No se pudo instalar Whisky.",
      detail: "Revisa tu conexión y vuelve a intentarlo, o instálalo manualmente desde https://getwhisky.app.",
    });
    return false;
  }
};
