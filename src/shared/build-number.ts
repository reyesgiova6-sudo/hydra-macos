/**
 * Nuestro esquema de versiones usa el número de ejecución del workflow, no
 * semver: cada release se etiqueta `macos-build-N` y la app guarda la N con la
 * que se compiló. Comparar esos números es exacto y no depende de que subamos
 * `version` en package.json en cada build.
 */
export const parseBuildNumber = (
  tag: string | null | undefined
): number | null => {
  const match = /^macos-build-(\d+)$/.exec(tag ?? "");
  if (!match) return null;

  const parsed = Number(match[1]);
  return Number.isFinite(parsed) ? parsed : null;
};

/** ¿Hay que avisar de `remote` estando en `installed`? */
export const isNewerBuild = (remote: number | null, installed: number): boolean =>
  remote !== null && installed > 0 && remote > installed;
