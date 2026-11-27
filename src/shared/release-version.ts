/**
 * Versiones de Hidra. Cada release se publica con la etiqueta `hidra-vX.Y.Z` y
 * la app compara su propia versión (la de package.json, que electron-builder
 * incrusta en el bundle) contra la última etiqueta publicada.
 */
export interface ReleaseVersion {
  major: number;
  minor: number;
  patch: number;
}

const TAG_PATTERN = /^hidra-v(\d+)\.(\d+)\.(\d+)$/;
const VERSION_PATTERN = /^(\d+)\.(\d+)\.(\d+)$/;

const toVersion = (match: RegExpExecArray): ReleaseVersion => ({
  major: Number(match[1]),
  minor: Number(match[2]),
  patch: Number(match[3]),
});

/** `hidra-v0.2.0` -> { 0, 2, 0 }. Cualquier otra etiqueta no es nuestra. */
export const parseReleaseTag = (tag: string | null | undefined): ReleaseVersion | null => {
  const match = TAG_PATTERN.exec(tag ?? "");
  return match ? toVersion(match) : null;
};

/** `0.2.0` -> { 0, 2, 0 }. Devuelve null si no es una versión X.Y.Z. */
export const parseVersion = (version: string | null | undefined): ReleaseVersion | null => {
  const match = VERSION_PATTERN.exec(version ?? "");
  return match ? toVersion(match) : null;
};

export const releaseTagFor = (version: string): string => `hidra-v${version}`;

const compare = (a: ReleaseVersion, b: ReleaseVersion): number =>
  a.major - b.major || a.minor - b.minor || a.patch - b.patch;

/** ¿Hay que ofrecer `remote` a alguien que tiene `installed`? */
export const isNewerRelease = (
  remote: ReleaseVersion | null,
  installed: ReleaseVersion | null
): boolean => remote !== null && installed !== null && compare(remote, installed) > 0;
