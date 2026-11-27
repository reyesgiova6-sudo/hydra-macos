import type { SteamPlatformSupport } from "@types";

/**
 * What a Mac user actually needs to know before downloading a game:
 *
 *  - can this build run natively, or does it need a translation layer?
 *  - does the store advertise networked play, and is that claim trustworthy
 *    on macOS?
 *
 * The answer is derived only from data the shop already returns, so showing it
 * costs no extra request and cannot fail on its own.
 */

/** How a title is expected to run on macOS. */
export type MacVerdict = "native" | "translation-layer" | "unknown";

/**
 * Trust level for the advertised network play, given the macOS build.
 *
 * A native macOS build with online modes is what the store itself promises.
 * A Windows-only build may still play online under Wine, but anti-cheat
 * systems routinely refuse to run there, so the honest label is "unverified".
 */
export type MacOnlineVerdict = "native" | "unverified" | "none" | "unknown";

/** Stable codes so the renderer owns the wording, not this module. */
export type MacCompatibilityReason =
  | "mac_build_listed"
  | "windows_build_only"
  | "platform_data_unavailable"
  | "online_modes_listed"
  | "no_online_modes_listed";

export interface MacCompatibility {
  verdict: MacVerdict;
  /** The store lists a macOS build. `null` when it says nothing either way. */
  native: boolean | null;
  /** The title needs Wine, CrossOver, Whisky or the Game Porting Toolkit. */
  needsTranslationLayer: boolean;
  hasOnline: boolean;
  /** Store wording for each networked mode, deduplicated and ordered. */
  onlineModes: string[];
  onlineVerdict: MacOnlineVerdict;
  reasons: MacCompatibilityReason[];
}

export interface MacCompatibilityInput {
  shop: string;
  platforms?: SteamPlatformSupport | null;
  categories?: { id?: number | string | null; description?: string | null }[] | null;
}

/**
 * Steam multiplayer category ids. Only these describe networked play; the
 * "Shared/Split Screen" family (24, 37, 39, 49) is local and must not count.
 *
 * 1 Multi-player, 9 Co-op, 20 MMO, 27 Cross-Platform Multiplayer,
 * 36 Online PvP, 38 Online Co-op, 47 LAN PvP, 48 LAN Co-op.
 */
const ONLINE_CATEGORY_IDS = new Set([1, 9, 20, 27, 36, 38, 47, 48]);

/** Fallback for shops that send names without ids. */
const ONLINE_CATEGORY_PATTERN =
  /online|multi-?player|co-?operative|co-?op|mmo|cross-platform|lan\b/i;

/** Names that look networked but are actually local. */
const LOCAL_ONLY_PATTERN = /shared\s*\/?\s*split|split\s*screen/i;

const readPlatforms = (
  platforms: SteamPlatformSupport | null | undefined
): SteamPlatformSupport | null => {
  if (!platforms) return null;
  // A triple with no flags tells us nothing; treat it as missing data.
  if (
    platforms.windows === undefined &&
    platforms.mac === undefined &&
    platforms.linux === undefined
  ) {
    return null;
  }
  return platforms;
};

const isOnlineCategory = (category: {
  id?: number | string | null;
  description?: string | null;
}) => {
  const id = Number(category.id);
  if (Number.isFinite(id) && ONLINE_CATEGORY_IDS.has(id)) {
    const description = category.description ?? "";
    return !LOCAL_ONLY_PATTERN.test(description);
  }
  const description = category.description?.trim() ?? "";
  if (!description || LOCAL_ONLY_PATTERN.test(description)) return false;
  return ONLINE_CATEGORY_PATTERN.test(description);
};

const uniqueModes = (categories: MacCompatibilityInput["categories"]) => {
  const modes = (categories ?? [])
    .filter(isOnlineCategory)
    .map((category) => category.description?.trim() ?? "")
    .filter((description) => description.length > 0);
  return [...new Set(modes)];
};

export const describeMacCompatibility = (
  input: MacCompatibilityInput
): MacCompatibility => {
  const platforms = readPlatforms(input.platforms);
  const native = platforms ? platforms.mac === true : null;
  const onlineModes = uniqueModes(input.categories);
  const hasOnline = onlineModes.length > 0;

  const verdict: MacVerdict =
    native === true
      ? "native"
      : native === false
        ? "translation-layer"
        : "unknown";

  const onlineVerdict: MacOnlineVerdict =
    native === null
      ? "unknown"
      : !hasOnline
        ? "none"
        : native
          ? "native"
          : "unverified";

  const reasons: MacCompatibilityReason[] = [];
  if (native === true) reasons.push("mac_build_listed");
  else if (native === false) reasons.push("windows_build_only");
  else reasons.push("platform_data_unavailable");
  reasons.push(hasOnline ? "online_modes_listed" : "no_online_modes_listed");

  return {
    verdict,
    native,
    needsTranslationLayer: native === false,
    hasOnline,
    onlineModes,
    onlineVerdict,
    reasons,
  };
};
