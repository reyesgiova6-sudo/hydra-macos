import { app, dialog, shell } from "electron";

import { isNewerBuild, parseBuildNumber } from "@shared";

import { logger } from "./logger";

const RELEASES_API =
  "https://api.github.com/repos/reyesgiova6-sudo/hydra-macos/releases/latest";
const TIMEOUT_MS = 15_000;

interface ReleasePayload {
  tag_name?: string;
  html_url?: string;
}

/** Build con la que se compiló esta copia; 0 si no se definió. */
export const currentBuildNumber = (): number => {
  const raw: string | undefined = import.meta.env.MAIN_VITE_BUILD_NUMBER;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
};

/**
 * Comprueba si hay una build más nueva publicada en GitHub y ofrece descargarla.
 *
 * No usa `electron-updater` a propósito: la actualización automática de macOS
 * exige una firma Developer ID válida para verificar el paquete, y estas builds
 * se firman de forma ad-hoc. Abrir la página de descarga funciona sin cuenta de
 * Apple y conserva todos los datos del usuario, que viven fuera del bundle.
 */
export const checkForMacUpdate = async (): Promise<void> => {
  if (process.platform !== "darwin" || !app.isPackaged) return;

  const installed = currentBuildNumber();
  if (installed <= 0) return;

  const response = await fetch(RELEASES_API, {
    headers: {
      Accept: "application/vnd.github+json",
      "User-Agent": `Hidra/${app.getVersion()}`,
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (!response.ok) return;

  const release = (await response.json()) as ReleasePayload;
  const remote = parseBuildNumber(release.tag_name);

  if (!isNewerBuild(remote, installed) || !release.html_url) return;

  logger.info("Hay una build más nueva de Hidra", {
    installed,
    remote,
    release: release.tag_name,
  });

  const { response: choice } = await dialog.showMessageBox({
    type: "info",
    buttons: ["Descargar", "Más tarde"],
    defaultId: 0,
    cancelId: 1,
    title: "Actualización disponible",
    message: `Hay una versión nueva de Hidra (build ${remote}).`,
    detail:
      "Se abrirá la página de descarga. Tus juegos, ajustes y datos se conservan.",
  });

  if (choice === 0) void shell.openExternal(release.html_url);
};

/** Envoltorio que nunca interrumpe el arranque de la app. */
export const scheduleMacUpdateCheck = (): void => {
  void checkForMacUpdate().catch((error) => {
    logger.warn("No se pudo comprobar si hay actualizaciones", error);
  });
};
