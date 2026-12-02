import { ASSEMBLYAI_DICTATION_MODEL, resolveByokModel } from "../helpers/transcriptionRoute";
import { useRegistryVersion } from "./useRegistryVersion";
import { useCallback, useMemo, useRef } from "react";
import { useShallow } from "zustand/react/shallow";
import { usePolicyStore } from "../stores/policyStore";
import { useManagedScopeResolution } from "../stores/enterpriseIdentityStore";
import {
  getSettings,
  selectPolicyEffectiveSettings,
  useSettingsStore,
} from "../stores/settingsStore";
import {
  apiAccessRestriction,
  filterModeOptionsByPolicy,
  getTranscriptionSelection,
  isByokTranscriptionAllowed,
  isModeAllowedByPolicy,
  isTranscriptionSelectionAllowed,
  isAudioFeatureAllowed,
  isMeetingAutoTranscriptionAllowed,
  isMeetingTranscriptionStartManual,
  isTranscriptionContextAllowed,
  reconcilePolicyModeSelection,
  transcriptionChoiceRefusal,
  type ApiAccessRestriction,
  type LocalModelRefusal,
  type PolicyDecisionSnapshot,
  type TranscriptionPolicyContext,
} from "../stores/policyRules";
import type { InferenceMode } from "../types/electron";
import type { PolicyScope } from "../types/policy";

/** The minimal reactive snapshot consumed by the pure policy rules. */
export function usePolicySnapshot(): PolicyDecisionSnapshot {
  const status = usePolicyStore((state) => state.status);
  const policy = usePolicyStore((state) => state.policy);
  const appVersion = usePolicyStore((state) => state.appVersion);
  return useMemo(() => ({ status, policy, appVersion }), [status, policy, appVersion]);
}

export function useApiAccessRestriction(): ApiAccessRestriction | null {
  return usePolicyStore(apiAccessRestriction);
}

export function useByokTranscriptionModelAllowed(
  policy: PolicyDecisionSnapshot
): (provider: string, model: string) => boolean {
  const manualCleanup = useManagedScopeResolution("dictationCleanup", "manual").kind === "manual";
  return useCallback(
    (provider, model) => isByokTranscriptionAllowed(policy, provider, model, () => manualCleanup),
    [policy, manualCleanup]
  );
}

/** Whether the selected dictation route can use AssemblyAI's own standard cleanup. */
export function useAssemblyAiDictationCleanup(): boolean {
  useRegistryVersion();
  const policy = usePolicySnapshot();
  const { batch, sttSetup, cleanupSetup } = useSettingsStore(
    useShallow((state) => {
      const s = selectPolicyEffectiveSettings(state, policy);
      return {
        batch:
          s.transcriptionMode === "providers" &&
          !s.useLocalWhisper &&
          s.cloudTranscriptionMode === "byok" &&
          s.cloudTranscriptionProvider === "assemblyai" &&
          resolveByokModel("assemblyai", s.cloudTranscriptionModel) ===
            ASSEMBLYAI_DICTATION_MODEL &&
          isAudioFeatureAllowed(policy, "dictation") &&
          isByokTranscriptionAllowed(policy, "assemblyai", ASSEMBLYAI_DICTATION_MODEL),
        sttSetup: s.enterpriseTranscriptionSetupMode,
        cleanupSetup: s.enterpriseSetupMode,
      };
    })
  );
  const stt = useManagedScopeResolution("transcription", sttSetup);
  const cleanup = useManagedScopeResolution("dictationCleanup", cleanupSetup);
  return batch && stt.kind === "manual" && cleanup.kind === "manual";
}

/** Reactive to both stores — updates when the policy or the relevant settings change. */
export function useTranscriptionContextAllowed(context: TranscriptionPolicyContext): boolean {
  const snapshot = usePolicySnapshot();
  const selection = useSettingsStore(
    useShallow((settings) =>
      getTranscriptionSelection(selectPolicyEffectiveSettings(settings, snapshot), context)
    )
  );
  const setupMode = useSettingsStore((settings) => settings.enterpriseTranscriptionSetupMode);
  const managed = useManagedScopeResolution(
    "transcription",
    setupMode,
    context === "meeting" ? "realtime" : "batch"
  );
  // Managed audio outranks the personal selection, which a restricted model list
  // may refuse. A meeting's setup error still reaches the start, which reports it.
  const usesManagedRoute =
    managed.kind === "managed" || (context === "meeting" && managed.kind === "error");
  return (
    isAudioFeatureAllowed(snapshot, context) &&
    (usesManagedRoute || isTranscriptionSelectionAllowed(snapshot, selection))
  );
}

/** Why the personal selection is refused, when choosing another local model would fix it. */
export function useTranscriptionChoiceRefusal(
  context: TranscriptionPolicyContext
): LocalModelRefusal | null {
  const snapshot = usePolicySnapshot();
  return useSettingsStore(
    useShallow((settings) =>
      transcriptionChoiceRefusal(
        snapshot,
        selectPolicyEffectiveSettings(settings, snapshot),
        context
      )
    )
  );
}

interface PolicyModeOptions<T> {
  modes: T[];
  effectiveMode: InferenceMode | null;
  /**
   * Selection handlers still enforce policy in case a stale renderer event
   * arrives after an option disappears.
   */
  isModeAllowed: (mode: InferenceMode) => boolean;
}

/** Visible mode options and a deterministic replacement for a denied managed selection. */
export function usePolicyModeOptions<T extends { id: InferenceMode; disabled?: boolean }>(
  options: T[],
  scope: PolicyScope,
  selectedMode: InferenceMode,
  providerCatalog?: {
    byokProviders: readonly string[];
    enterpriseProviders?: readonly string[];
  }
): PolicyModeOptions<T> {
  const snapshot = usePolicySnapshot();
  const modes = filterModeOptionsByPolicy(options, scope, snapshot, providerCatalog);
  const selectionIsVisible = modes.some((option) => option.id === selectedMode && !option.disabled);
  const preservesRawSelection = snapshot.status === "idle" || snapshot.status === "unmanaged";
  return {
    modes,
    effectiveMode:
      preservesRawSelection || selectionIsVisible
        ? selectedMode
        : reconcilePolicyModeSelection(options, scope, snapshot, selectedMode, providerCatalog),
    isModeAllowed: (mode: InferenceMode) => isModeAllowedByPolicy(snapshot, scope, mode),
  };
}
