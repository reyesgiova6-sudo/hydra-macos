/**
 * Capas de traducción que Hidra reconoce en macOS.
 *
 * Notas de por qué la lista es corta:
 * - Whisky (Whisky-App/Whisky) quedó archivado en 2025, así que no se ofrece.
 * - `wine-stable` está deshabilitado en Homebrew por Gatekeeper
 *   (disable_reason: fails_gatekeeper_check), así que no se instala solo.
 * - Highball no aparece aquí porque Hidra lo trae incluido y lo gestiona aparte.
 */
export interface MacRuntimeOption {
  id: "crossover";
  label: string;
  /** `null` = no se instala desde la app; se abre su página. */
  installCommand: string | null;
  homepage: string;
  launchHint: string;
}

export const MAC_RUNTIME_OPTIONS: readonly MacRuntimeOption[] = [
  {
    id: "crossover",
    label: "CrossOver",
    installCommand: null,
    homepage: "https://www.codeweavers.com/products/crossover-mac/",
    launchHint: "De pago, con soporte comercial. Hidra lanza con cxstart si lo detecta.",
  },
];

/** Dónde queda instalada cada capa, para detectarla en el siguiente lanzamiento. */
export const isMacRuntimeInstalled = (
  option: MacRuntimeOption,
  exists: (candidate: string) => boolean
): boolean => {
  const bundles: Record<MacRuntimeOption["id"], string> = {
    crossover: "/Applications/CrossOver.app",
  };
  return exists(bundles[option.id]);
};
