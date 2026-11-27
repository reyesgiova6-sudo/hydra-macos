import fs from "node:fs";
import path from "node:path";

/**
 * Cuando la lista de ejecutables que publica el servicio no trae nada útil (o el
 * repack renombró el binario), la app se quedaba pidiendo al usuario que buscara
 * el .exe a mano. Esto elige el candidato más probable por su cuenta.
 *
 * La puntuación es pura y se prueba sin tocar el disco; el recorrido del árbol
 * vive en `findWindowsExecutableFallback`.
 */
export interface ExecutableCandidate {
  path: string;
  relativePath: string;
  size: number;
  depth: number;
}

/** Instaladores, redistribuibles y ayudantes que nunca son el juego. */
const NOISE_PATTERN =
  /(unins|uninst|setup|install|redist|vcredist|vc_redist|dxsetup|dxwebsetup|directx|dotnet|ndp\d|physx|oalinst|crashpad|crashreport|unitycrashhandler|prereq|benchmark|report)/i;

/** Un lanzador real pesa más que un stub de arranque. */
const MIN_EXECUTABLE_BYTES = 64 * 1024;

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");

const basenameWithoutExtension = (relativePath: string) =>
  path.basename(relativePath).replace(/\.exe$/i, "");

export const rankWindowsExecutableCandidates = (
  candidates: ExecutableCandidate[],
  gameTitle: string
): string | null => {
  const wanted = normalize(gameTitle);

  const scored = candidates
    .filter((candidate) => !NOISE_PATTERN.test(candidate.relativePath))
    .filter((candidate) => candidate.size >= MIN_EXECUTABLE_BYTES)
    .map((candidate) => {
      const name = normalize(basenameWithoutExtension(candidate.relativePath));

      let score = 0;

      // El nombre del juego es la señal más fuerte que hay sin otra información.
      if (wanted && name) {
        if (name === wanted) score += 200;
        else if (name.includes(wanted) || wanted.includes(name)) score += 100;
      }

      // Los ejecutables del juego suelen estar en la raíz o un nivel abajo.
      score -= candidate.depth * 10;

      // El binario principal pesa mucho más que cualquier ayudante.
      score += Math.min(candidate.size / (5 * 1024 * 1024), 20);

      return { candidate, score };
    })
    .sort((a, b) => b.score - a.score);

  return scored[0]?.candidate.path ?? null;
};

const collectExecutables = async (
  root: string,
  directory: string,
  depth: number,
  maxDepth: number,
  found: ExecutableCandidate[]
) => {
  if (depth > maxDepth) return;

  const entries = await fs.promises
    .readdir(directory, { withFileTypes: true })
    .catch(() => []);
  if (entries.length === 0) return;

  for (const entry of entries) {
    const absolute = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      await collectExecutables(root, absolute, depth + 1, maxDepth, found);
      continue;
    }

    if (!entry.isFile() || !entry.name.toLowerCase().endsWith(".exe")) continue;

    const stats = await fs.promises.stat(absolute).catch(() => null);
    if (!stats) continue;

    found.push({
      path: absolute,
      relativePath: path.relative(root, absolute),
      size: stats.size,
      depth,
    });
  }
};

export const findWindowsExecutableFallback = async (
  root: string,
  gameTitle: string,
  maxDepth = 3
): Promise<string | null> => {
  const found: ExecutableCandidate[] = [];
  await collectExecutables(root, root, 0, maxDepth, found);
  return rankWindowsExecutableCandidates(found, gameTitle);
};
