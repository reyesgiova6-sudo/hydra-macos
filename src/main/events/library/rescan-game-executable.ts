import { registerEvent } from "../register-event";
import { GameFilesManager } from "@main/services";
import type { GameShop } from "@types";

/**
 * Vuelve a buscar el ejecutable de un juego ya descargado.
 *
 * Sirve cuando la detección del momento de la descarga no encontró nada —lista
 * del servicio vacía, repack con nombres raros, build vieja— y el usuario se
 * queda mirando un botón «Select executable» sin saber qué archivo elegir.
 */
const rescanGameExecutable = async (
  _event: Electron.IpcMainInvokeEvent,
  shop: GameShop,
  objectId: string
): Promise<boolean> => {
  const manager = new GameFilesManager(shop, objectId);
  return manager.searchAndBindExecutable();
};

registerEvent("rescanGameExecutable", rescanGameExecutable);
