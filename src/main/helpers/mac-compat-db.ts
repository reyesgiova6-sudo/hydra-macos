/**
 * Nombres de archivo de la base de Highball (highball-db, CC0).
 *
 * Cada juego vive en `db/games/<slug>.json` y el slug sale del título:
 *   "Baldur's Gate 3"                      -> baldur-s-gate-3
 *   "18 Wheels of Steel: Extreme Trucker"  -> 18-wheels-of-steel-extreme-trucker
 */
export const highballSlug = (title: string): string =>
  title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    // Apóstrofos se eliminan, no se convierten en guion: "Baldur's" -> "baldurs"
    // no, la base los parte con guion, así que se reemplazan por "-".
    .replace(/['"`]/g, "-")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");

/** Veredicto tal como lo publica la base, reducido a lo que la UI muestra. */
export interface MacGameVerdict {
  status: string | null;
  renderer: string | null;
  nativeMac: boolean;
  nativeMacNote: string | null;
  firstKnownIssue: string | null;
}

interface RawGameEntry {
  status?: string;
  renderer?: string;
  nativeMac?: { available?: boolean; note?: string } | null;
  knownIssues?: { symptom?: string }[];
}

export const toMacGameVerdict = (entry: RawGameEntry): MacGameVerdict => ({
  status: entry.status ?? null,
  renderer: entry.renderer ?? null,
  nativeMac: entry.nativeMac?.available === true,
  nativeMacNote: entry.nativeMac?.note ?? null,
  firstKnownIssue: entry.knownIssues?.[0]?.symptom ?? null,
});
