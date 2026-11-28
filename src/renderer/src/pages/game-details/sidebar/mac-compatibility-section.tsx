import {
  AlertIcon,
  CheckCircleFillIcon,
  QuestionIcon,
} from "@primer/octicons-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { MacEnvironmentState, MacGameVerdict } from "@types";
import type { MacCompatibility, MacOnlineVerdict, MacVerdict } from "@shared";
import { SidebarSection } from "../sidebar-section/sidebar-section";
import "./mac-compatibility-section.scss";

const verdictTranslation: Record<MacVerdict, string> = {
  native: "mac_native",
  "translation-layer": "mac_translation",
  unknown: "mac_unknown",
};

const onlineTranslation: Record<MacOnlineVerdict, string> = {
  native: "mac_online_native",
  unverified: "mac_online_unverified",
  none: "mac_no_online",
  unknown: "mac_online_unknown",
};

const VerdictIcon = ({ verdict }: { verdict: MacVerdict }) => {
  if (verdict === "native") return <CheckCircleFillIcon size={16} />;
  if (verdict === "translation-layer") return <AlertIcon size={16} />;
  return <QuestionIcon size={16} />;
};

/** Cómo se lee el veredicto de la base de Highball. */
const describeDbVerdict = (verdict: MacGameVerdict): string => {
  if (verdict.nativeMac) return "Hay versión nativa para Mac";
  if (verdict.status === "verified") return "Verificado en Apple Silicon";
  if (verdict.status === "community") return "Funciona según la comunidad";
  if (verdict.status === "broken") return "No funciona en Apple Silicon";
  return "Sin veredicto de la comunidad";
};

const dbVerdictClass = (verdict: MacGameVerdict): string => {
  if (verdict.nativeMac || verdict.status === "verified") return "good";
  if (verdict.status === "community") return "warn";
  if (verdict.status === "broken") return "bad";
  return "unknown";
};

export interface MacCompatibilitySectionProps {
  compatibility: MacCompatibility;
  /** Título del juego; con él se consulta la base de Highball. */
  title?: string;
}

/**
 * Muestra, antes de descargar, si el título corre en este Mac, si el juego en
 * línea es fiable aquí y qué dice la base pública de Highball. También el estado
 * del entorno de Windows, para no descubrirlo al pulsar Jugar.
 */
export function MacCompatibilitySection({
  compatibility,
  title,
}: MacCompatibilitySectionProps) {
  const { t } = useTranslation("game_details");
  const [verdict, setVerdict] = useState<MacGameVerdict | null>(null);
  const [environment, setEnvironment] = useState<MacEnvironmentState | null>(null);

  useEffect(() => {
    const load = window.electron?.getMacGameVerdict;
    if (!title || typeof load !== "function") return;

    let cancelled = false;
    void load(title)
      .then((value) => {
        if (!cancelled) setVerdict(value);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [title]);

  useEffect(() => {
    const load = window.electron?.getMacEnvironment;
    if (typeof load !== "function") return;

    let cancelled = false;
    void load()
      .then((value) => {
        if (!cancelled) setEnvironment(value);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <SidebarSection title={t("mac_compatibility")}>
      <div className="mac-compatibility">
        <div
          className={`mac-compatibility__verdict mac-compatibility__verdict--${compatibility.verdict}`}
          data-verdict={compatibility.verdict}
        >
          <span className="mac-compatibility__icon" aria-hidden="true">
            <VerdictIcon verdict={compatibility.verdict} />
          </span>
          <span className="mac-compatibility__label">
            {t(verdictTranslation[compatibility.verdict])}
          </span>
        </div>

        <div className="mac-compatibility__row">
          <span className="mac-compatibility__row-label">{t("mac_online")}</span>
          <span
            className={`mac-compatibility__row-value mac-compatibility__row-value--${compatibility.onlineVerdict}`}
          >
            {t(onlineTranslation[compatibility.onlineVerdict])}
          </span>
        </div>

        {verdict && (
          <div className="mac-compatibility__row">
            <span className="mac-compatibility__row-label">Highball</span>
            <span
              className={`mac-compatibility__row-value mac-compatibility__row-value--${dbVerdictClass(
                verdict
              ) === "good" ? "native" : dbVerdictClass(verdict) === "warn" ? "unverified" : "none"}`}
            >
              {describeDbVerdict(verdict)}
            </span>
          </div>
        )}

        {verdict?.firstKnownIssue && (
          <p className="mac-compatibility__hint">{verdict.firstKnownIssue}</p>
        )}

        {compatibility.hasOnline && (
          <ul className="mac-compatibility__modes">
            {compatibility.onlineModes.map((mode) => (
              <li key={mode} className="mac-compatibility__mode">
                {mode}
              </li>
            ))}
          </ul>
        )}

        {environment && (
          <div className="mac-compatibility__row">
            <span className="mac-compatibility__row-label">Entorno Windows</span>
            <span
              className={`mac-compatibility__row-value mac-compatibility__row-value--${
                environment.ready ? "native" : "unverified"
              }`}
            >
              {environment.ready
                ? environment.d3dMetal
                  ? "Listo · D3DMetal"
                  : "Listo · renderer de reserva"
                : environment.highballAvailable
                  ? "Se prepara al jugar"
                  : "No disponible en Intel"}
            </span>
          </div>
        )}

        {compatibility.needsTranslationLayer && (
          <p className="mac-compatibility__hint">{t("mac_translation_hint")}</p>
        )}
      </div>
    </SidebarSection>
  );
}
