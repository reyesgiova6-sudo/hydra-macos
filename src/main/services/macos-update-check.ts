import { app, dialog, shell } from "electron";

import { isNewerRelease, parseReleaseTag, parseVersion } from "@shared";

import { logger } from "./logger";

const RELEASES_API =
  "https://api.github.com/repos/reyesgiova6-sudo/hydra-macos/releases/latest";
const TIMEOUT_MS = 15_000;

interface ReleasePayload {
  tag_name?: string;
  html_url?: string;
}

/**
 * Busca una versión nueva de Hidra publicada en GitHub y ofrece abrir la página
 * de descarga.
 *
 * No usa `electron-updater`: la actualización automática de macOS exige una
 * firma Developer ID para verificar el paquete, y las builds se firman ad-hoc.
 * Abrir la página funciona sin cuenta de Apple y no toca los datos del usuario,
 * que viven fuera del bundle.
 */
export const checkForMacUpdate = async (): Promise<void> => {
  if (process.platform !== "darwin" || !app.isPackaged) return;

  const installed = parseVersion(app.getVersion());
  if (!installed) return;

  const response = await fetch(RELEASES_API, {
    headers: {
      Accept: "application/vnd.github+json",
      "User-Agent": `Hidra/${app.getVersion()}`,
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (!response.ok) return;

  const release = (await response.json()) as ReleasePayload;
  const remote = parseReleaseTag(release.tag_name);

  // Se registra siempre, para poder comprobar desde el log del smoke que la
  // consulta ocurrió y con qué versiones, no solo cuando hay novedad.
  logger.info("Comprobación de actualizaciones", {
    installed: app.getVersion(),
    remote: release.tag_name ?? null,
    newer: isNewerRelease(remote, installed),
  });

  if (!isNewerRelease(remote, installed) || !release.html_url) return;

  const label = release.tag_name?.replace(/^hidra-v/, "") ?? "";
  logger.info("Hay una versión nueva de Hidra", {
    installed: app.getVersion(),
    remote: label,
  });

  const { response: choice } = await dialog.showMessageBox({
    type: "info",
    buttons: ["Descargar", "Más tarde"],
    defaultId: 0,
    cancelId: 1,
    title: "Actualización disponible",
    message: `Hidra ${label} ya está disponible.`,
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
