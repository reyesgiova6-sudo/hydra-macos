import { registerEvent } from "../register-event";
import { getMacGameVerdict } from "@main/services/highball-compat";

/**
 * Consulta la base CC0 de Highball por título y devuelve el veredicto compacto.
 * Nunca lanza: sin red o sin entrada devuelve `null` y la ficha sigue igual.
 */
const getMacGameVerdictEvent = async (
  _event: Electron.IpcMainInvokeEvent,
  title: string
) => getMacGameVerdict(title).catch(() => null);

registerEvent("getMacGameVerdict", getMacGameVerdictEvent);
