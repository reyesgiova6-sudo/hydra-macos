/**
 * Qué tipo de paquete de Windows es este juego.
 *
 * Los juegos de Microsoft Store (GDK) necesitan Xbox Gaming Services
 * (`xgametime.dll`), que no existe ni en macOS ni en Wine: se quedan en
 * «Waiting for Xbox to Initialise» aunque la parte gráfica funcione.
 *
 * Detectarlo antes de lanzar evita que el usuario crea que el problema es el
 * renderer o el motor, cuando el paquete es de otra tienda.
 */
export type WindowsPackageKind = "gdk" | "steam" | "unknown";

const GDK_MARKERS = ["MicrosoftGame.config", "MSIXVC", "GDK_Helper.bat"];
const STEAM_MARKERS = ["steam_api64.dll", "steam_api.dll"];

export const detectWindowsPackageKind = (
  directory: string,
  exists: (candidate: string) => boolean
): WindowsPackageKind => {
  const has = (name: string) =>
    exists(`${directory}/${name}`) || exists(`${directory}\\${name}`);

  if (GDK_MARKERS.some(has)) return "gdk";
  if (STEAM_MARKERS.some(has)) return "steam";
  return "unknown";
};
