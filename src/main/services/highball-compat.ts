import fs from "node:fs";
import path from "node:path";

import { app } from "electron";

import {
  highballSlug,
  toMacGameVerdict,
  type MacGameVerdict,
} from "@main/helpers/mac-compat-db";

import { logger } from "./logger";

/**
 * Veredicto de compatibilidad de la base pública de Highball
 * (github.com/gauthierpiarrette/highball-db, CC0): si el juego corre en Apple
 * Silicon, con qué renderer y qué problema conocido tiene.
 *
 * Se consulta por el slug del título, se cachea en disco una semana y un 404 se
 * recuerda como "no está en la base", para no repetir la petición.
 */
const BASE_URL =
  "https://raw.githubusercontent.com/gauthierpiarrette/highball-db/main/db/games";
const CACHE_TTL_MS = 7 * 24 * 60 * 60_000;
const REQUEST_TIMEOUT_MS = 8_000;

interface CacheEntry {
  fetchedAt: number;
  verdict: MacGameVerdict | null;
}

const memory = new Map<string, CacheEntry>();

const cacheDirectory = () =>
  path.join(app.getPath("userData"), "highball-compat");

const cachePath = (slug: string) => path.join(cacheDirectory(), `${slug}.json`);

const readCache = (slug: string): CacheEntry | null => {
  const inMemory = memory.get(slug);
  if (inMemory && Date.now() - inMemory.fetchedAt < CACHE_TTL_MS) return inMemory;

  try {
    const parsed = JSON.parse(fs.readFileSync(cachePath(slug), "utf8")) as CacheEntry;
    if (typeof parsed.fetchedAt !== "number") return null;
    if (Date.now() - parsed.fetchedAt >= CACHE_TTL_MS) return null;
    memory.set(slug, parsed);
    return parsed;
  } catch {
    return null;
  }
};

const writeCache = (slug: string, verdict: MacGameVerdict | null) => {
  const entry: CacheEntry = { fetchedAt: Date.now(), verdict };
  memory.set(slug, entry);

  try {
    fs.mkdirSync(cacheDirectory(), { recursive: true });
    fs.writeFileSync(cachePath(slug), JSON.stringify(entry));
  } catch (error) {
    logger.warn("No se pudo cachear el veredicto de compatibilidad", error);
  }
};

export const getMacGameVerdict = async (
  title: string
): Promise<MacGameVerdict | null> => {
  if (process.platform !== "darwin" || !title.trim()) return null;

  const slug = highballSlug(title);
  if (!slug) return null;

  const cached = readCache(slug);
  if (cached) return cached.verdict;

  try {
    const response = await fetch(`${BASE_URL}/${slug}.json`, {
      headers: { "User-Agent": "Hidra", Accept: "application/json" },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (response.status === 404) {
      writeCache(slug, null);
      return null;
    }
    if (!response.ok) return null;

    const verdict = toMacGameVerdict(await response.json());
    writeCache(slug, verdict);
    return verdict;
  } catch (error) {
    // Sin red se devuelve null; el resto de la ficha sigue funcionando.
    logger.warn("No se pudo consultar la base de compatibilidad", { slug, error });
    return null;
  }
};
