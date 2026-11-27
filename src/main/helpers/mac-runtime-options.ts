/**
 * Qué capa de traducción ofrecer para jugar juegos de Windows en macOS.
 *
 * Solo se incluyen opciones que existen, se pueden instalar y están habilitadas
 * en Homebrew. `wine-stable` queda fuera: Homebrew lo deshabilitó porque no
 * supera la comprobación de Gatekeeper (disable_reason: fails_gatekeeper_check).
 */
export interface MacRuntimeOption {
  id: "crossover" | "whisky";
  label: string;
  /** Lo que el usuario confirma antes de instalar nada. */
  installCommand: string | null;
  homepage: string;
  /** Lo que Hidra hace con el juego cuando esta capa está presente. */
  launchHint: string;
}

export const MAC_RUNTIME_OPTIONS: readonly MacRuntimeOption[] = [
  {
    id: "crossover",
    label: "CrossOver",
    installCommand: null,
    homepage: "https://www.codeweavers.com/products/crossover-mac/",
    launchHint: "Recomendado. De pago; la compra y la licencia son tuyas.",
  },
  {
    id: "whisky",
    label: "Whisky",
    installCommand: "brew install --cask whisky",
    homepage: "https://getwhisky.app/",
    launchHint: "Gratis. Se instala con Homebrew; abre el juego desde Whisky.",
  },
];

/** Dónde se instala cada capa tras la instalación, para detectarla luego. */
export const isMacRuntimeInstalled = (
  option: MacRuntimeOption,
  exists: (candidate: string) => boolean
): boolean => {
  const bundles: Record<MacRuntimeOption["id"], string> = {
    crossover: "/Applications/CrossOver.app",
    whisky: "/Applications/Whisky.app",
  };
  return exists(bundles[option.id]);
};
