import {
  PLANS_BILLING_TARGET,
  PLANS_BILLING_WORKSPACE_PREFIX,
  plansBillingTarget,
  isPlansBillingTarget,
} from "../helpers/settingsTargets.js";

export type SettingsSectionType =
  | "account"
  | "general"
  | "toneStyle"
  | "hotkeys"
  | "plansBilling"
  | "workspaceGeneral"
  | "workspacePeople"
  | "workspaceTeamspaces"
  | "workspaceDeveloper"
  | "speechToText"
  | "llms"
  | "privacyData"
  | "system";

export type SettingsNavGroup = "account" | "workspace" | "aiModels" | "system";

export interface SettingsNavEntry {
  id: SettingsSectionType;
  group: SettingsNavGroup;
}

export interface SettingsNavInput {
  isSignedIn: boolean;
  hasWorkspace: boolean;
  canManageSettings: boolean;
}

// The old AI Models sidebar had four items (transcription, meetings,
// intelligence, agentMode) — they now collapse into two: speechToText + llms.
// Legacy deep-links land on the matching sub-tab via LEGACY_SUB_TAB.
// "dictationAgent" (the Home GPU banner) and "noteFormatting" (a note action's
// error toast) are live deep-links, not legacy aliases. "workspace" was the
// single workspace page before it split into General, People and Developer.
export const SECTION_ALIASES: Record<string, SettingsSectionType> = {
  aiModels: "llms",
  agentConfig: "llms",
  agentMode: "llms",
  dictationAgent: "llms",
  intelligence: "llms",
  meetings: "llms",
  noteFormatting: "llms",
  prompts: "llms",
  transcription: "speechToText",
  uploadTranscription: "speechToText",
  noteRecording: "speechToText",
  softwareUpdates: "system",
  privacy: "privacyData",
  permissions: "privacyData",
  developer: "system",
  workspace: "workspaceGeneral",
};

export const LEGACY_SUB_TAB: Record<string, string> = {
  transcription: "dictation",
  uploadTranscription: "upload",
  noteRecording: "noteRecording",
  dictationAgent: "dictationAgent",
  meetings: "noteFormatting",
  noteFormatting: "noteFormatting",
  intelligence: "dictationCleanup",
  agentMode: "chatIntelligence",
  agentConfig: "chatIntelligence",
  aiModels: "dictationCleanup",
  prompts: "dictationCleanup",
};

const WORKSPACE_SECTIONS: ReadonlySet<SettingsSectionType> = new Set([
  "workspaceGeneral",
  "workspacePeople",
  "workspaceTeamspaces",
  "workspaceDeveloper",
]);

/**
 * FreeWhispr ships a single, flat settings list: no account, no workspace, no
 * plans. Sections that only existed for those are not offered at all.
 */
export function buildSettingsNav(_input: SettingsNavInput): SettingsNavEntry[] {
  return [
    { id: "general", group: "account" },
    { id: "hotkeys", group: "account" },
    { id: "speechToText", group: "aiModels" },
    { id: "llms", group: "aiModels" },
    { id: "privacyData", group: "system" },
    { id: "system", group: "system" },
  ];
}

export type PlansBillingRequest = { kind: "personal" } | { kind: "workspace"; workspaceId: string };

export function parsePlansBillingTarget(target: string | undefined): PlansBillingRequest | null {
  if (!isPlansBillingTarget(target)) return null;
  if (target === PLANS_BILLING_TARGET) return { kind: "personal" };
  return { kind: "workspace", workspaceId: target.slice(PLANS_BILLING_WORKSPACE_PREFIX.length) };
}

export function resolveSettingsSection(
  requested: string | undefined,
  available: SettingsNavEntry[]
): SettingsSectionType {
  if (!requested) return "general";
  if (isPlansBillingTarget(requested)) return "general";
  const section = SECTION_ALIASES[requested] ?? requested;
  if (available.some((entry) => entry.id === section)) return section as SettingsSectionType;
  return "general";
}

export type WorkspacePlanSection = `plansBilling:workspace:${string}`;

// plansBillingTarget is untyped JS (shared with main); this gives openSettingsSection its literal.
export function workspacePlanSection(workspaceId: string): WorkspacePlanSection {
  return plansBillingTarget(workspaceId) as WorkspacePlanSection;
}
