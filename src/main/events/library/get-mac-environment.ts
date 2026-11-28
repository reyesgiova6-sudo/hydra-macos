import { registerEvent } from "../register-event";
import { highballState } from "@main/helpers/mac-highball";
import type { MacEnvironmentState } from "@types";

/**
 * Estado del entorno de Windows para mostrarlo en la ficha antes de jugar,
 * en lugar de descubrirlo al pulsar Jugar.
 */
const getMacEnvironment = async (): Promise<MacEnvironmentState | null> => {
  if (process.platform !== "darwin") return null;

  const state = highballState();

  return {
    highballAvailable: process.arch === "arm64",
    ready: state !== null,
    bottle: state?.bottle ?? null,
    engineId: state?.engineId ?? null,
    d3dMetal: state?.d3dMetal ?? false,
  };
};

registerEvent("getMacEnvironment", getMacEnvironment);
