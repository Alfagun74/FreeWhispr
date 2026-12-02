import type { SettingsState } from "../../stores/settingsStore.ts";
import type { OnboardingByokDraft } from "./flow.ts";

/** The saved settings the BYOK step reads to reopen on what the user already configured. */
export type SavedByokSnapshot = Pick<
  SettingsState,
  "useLocalWhisper" | "transcriptionMode" | "cloudTranscriptionProvider" | "cloudTranscriptionModel"
>;

export interface SavedByokConfig {
  draft: OnboardingByokDraft;
}

const hostedConfig = (provider: string, model: string): SavedByokConfig => ({
  draft: { selectedProvider: provider, selectedModel: model },
});

/**
 * The provider setup already saved for dictation, as the draft the step opens on.
 * Null when there is nothing to reopen: a first run, Local, or a self-hosted
 * endpoint (onboarding only configures hosted providers).
 */
export function resolveSavedByokConfig(settings: SavedByokSnapshot): SavedByokConfig | null {
  if (settings.useLocalWhisper) return null;
  if (settings.transcriptionMode !== "providers") return null;
  const provider = settings.cloudTranscriptionProvider;
  // "custom" is the self-hosted endpoint route, which this step does not offer.
  if (!provider || provider === "custom") return null;
  return hostedConfig(provider, settings.cloudTranscriptionModel);
}

export function isBlankByokDraft(draft: OnboardingByokDraft): boolean {
  return !(draft.selectedProvider || draft.selectedModel);
}
