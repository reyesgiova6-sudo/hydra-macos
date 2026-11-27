import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const TIMEOUT_MS = 2_000;
const MAX_OUTPUT_BYTES = 64 * 1024;

/**
 * macOS no expone la ventana en primer plano a un proceso sin permisos, pero sí
 * la aplicación activa. `lsappinfo front` devuelve su ASN y
 * `lsappinfo info -only pid <asn>` el PID. Es lo que usa este módulo.
 *
 * Los parsers están separados del `execFile` para poder probarlos sin macOS.
 */

/** `lsappinfo front` imprime una sola línea tipo `ASN:0x0-0x1a2b3-...`. */
export const parseLsappinfoAsn = (output: string): string | null => {
  const line = output
    .split("\n")
    .map((value) => value.trim())
    .find((value) => value.length > 0);

  return line && line.startsWith("ASN:") ? line : null;
};

/** `lsappinfo info -only pid <asn>` imprime `"pid"=1234` entre comillas. */
export const parseLsappinfoPid = (output: string): number | null => {
  const match = /"pid"\s*=\s*(\d+)/.exec(output);
  if (!match) return null;

  const pid = Number(match[1]);
  return Number.isInteger(pid) && pid > 0 ? pid : null;
};

export const readMacFrontmostPid = async (): Promise<number | null> => {
  if (process.platform !== "darwin") return null;

  try {
    const { stdout: frontOutput } = await execFileAsync("lsappinfo", ["front"], {
      timeout: TIMEOUT_MS,
      maxBuffer: MAX_OUTPUT_BYTES,
    });

    const asn = parseLsappinfoAsn(frontOutput);
    if (!asn) return null;

    const { stdout: infoOutput } = await execFileAsync(
      "lsappinfo",
      ["info", "-only", "pid", asn],
      { timeout: TIMEOUT_MS, maxBuffer: MAX_OUTPUT_BYTES }
    );

    return parseLsappinfoPid(infoOutput);
  } catch {
    // `lsappinfo` puede fallar en sesiones sin interfaz; eso es "desconocido",
    // no un error que deba interrumpir el bucle principal.
    return null;
  }
};
