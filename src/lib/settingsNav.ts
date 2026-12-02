import { SECTION_ALIASES } from "../helpers/settingsTargets.js";

export type SettingsSectionType =
  | "general"
  | "hotkeys"
  | "speechToText"
  | "llms"
  | "privacyData"
  | "system";

export type SettingsNavGroup = "general" | "aiModels" | "system";

export interface SettingsNavEntry {
  id: SettingsSectionType;
  group: SettingsNavGroup;
}

export interface SettingsNavInput {
  isSignedIn?: boolean;
  hasWorkspace?: boolean;
  canManageSettings?: boolean;
}

// Legacy deep-links from an earlier build land on the matching section instead
// of reopening at "general". Anything unknown falls back to "general".
export { SECTION_ALIASES };

export const LEGACY_SUB_TAB: Record<string, string> = {
  transcription: "dictation",
  softwareUpdates: "updates",
  permissions: "permissions",
};

/**
 * FreeWhispr ships a single, flat settings list: no account, no workspace, no
 * plans. Sections that only existed for those are not offered at all.
 */
export function buildSettingsNav(_input: SettingsNavInput = {}): SettingsNavEntry[] {
  return [
    { id: "general", group: "general" },
    { id: "hotkeys", group: "general" },
    { id: "speechToText", group: "aiModels" },
    { id: "llms", group: "aiModels" },
    { id: "privacyData", group: "system" },
    { id: "system", group: "system" },
  ];
}

export function resolveSettingsSection(
  requested: string | undefined,
  available: SettingsNavEntry[]
): SettingsSectionType {
  if (!requested) return "general";
  const section = SECTION_ALIASES[requested] ?? requested;
  if (available.some((entry) => entry.id === section)) return section as SettingsSectionType;
  return "general";
}
