import {
  AlertIcon,
  CheckCircleFillIcon,
  QuestionIcon,
} from "@primer/octicons-react";
import { useTranslation } from "react-i18next";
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

export interface MacCompatibilitySectionProps {
  compatibility: MacCompatibility;
}

/**
 * Shows, before downloading, whether the title runs on this Mac and whether the
 * networked play the store advertises is trustworthy here.
 */
export function MacCompatibilitySection({
  compatibility,
}: MacCompatibilitySectionProps) {
  const { t } = useTranslation("game_details");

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
          <span className="mac-compatibility__row-label">
            {t("mac_online")}
          </span>
          <span
            className={`mac-compatibility__row-value mac-compatibility__row-value--${compatibility.onlineVerdict}`}
          >
            {t(onlineTranslation[compatibility.onlineVerdict])}
          </span>
        </div>

        {compatibility.hasOnline && (
          <ul className="mac-compatibility__modes">
            {compatibility.onlineModes.map((mode) => (
              <li key={mode} className="mac-compatibility__mode">
                {mode}
              </li>
            ))}
          </ul>
        )}

        {compatibility.needsTranslationLayer && (
          <p className="mac-compatibility__hint">{t("mac_translation_hint")}</p>
        )}
      </div>
    </SidebarSection>
  );
}
