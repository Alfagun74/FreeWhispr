// How OnboardingFlow wires the "We recommend these settings" step: what the plan
// is built from, and what its Proceed does.
import { buildLocalSetupPlan, type LocalSetupPlan } from "../../config/localSetup";
import { getWhisperModelInfo } from "../../models/ModelRegistry";
import type { PolicyDecisionSnapshot } from "../../stores/policyRules";
import type { ComputerProfile } from "../../types/electron";
import {
  activatePendingLocalSetupModel,
  applyLocalSetupSettings,
  rememberPendingLocalSetupRows,
} from "./localSetupSettings";
import type { LocalSetupHandOff } from "./useLocalSetupDownloads";

/**
 * FreeWhispr has no workspace, device or account policy: the local setup always
 * plans against the same unmanaged, permissive snapshot instead of waiting for a
 * policy fetch that never happens.
 */
const UNMANAGED_POLICY: PolicyDecisionSnapshot = {
  status: "unmanaged",
  policy: null,
  appVersion: null,
};

const DEFAULT_WHISPER_MODEL = "base";

/**
 * The step's plan, or null while the computer read is still pending. Local setup is
 * whisper.cpp only: the plan's language-aware row is replaced by the user's saved
 * whisper model (or the default), and the text rows (cleanup) are left out because
 * dictation is the whole product. The bundled VAD model needs no download.
 */
export function planLocalSetup(input: {
  profile: ComputerProfile | null;
  spokenLanguages: string[];
  whisperModel: string;
}): LocalSetupPlan | null {
  const { profile } = input;
  if (!profile) return null;

  const base = buildLocalSetupPlan({
    profile,
    spokenLanguages: input.spokenLanguages,
    policy: UNMANAGED_POLICY,
  });
  const picked = base.rows.find((row) => row.id === "dictation");

  const modelId = getWhisperModelInfo(input.whisperModel)
    ? input.whisperModel
    : DEFAULT_WHISPER_MODEL;
  const info = getWhisperModelInfo(modelId);
  if (!info) return null;

  const label = picked?.label && picked.label !== "unavailable" ? picked.label : "fast";
  const dictation = {
    id: "dictation" as const,
    modelId,
    modelName: info.name,
    // Whisper.cpp is OpenAI's model, so the row shows that mark.
    providerIcon: "openai",
    download: {
      kind: "whisper" as const,
      id: modelId,
      bytes: info.sizeMb * 1e6,
    },
    label,
    // Kept from the language-aware pick: it says when whisper must detect the
    // language instead of transcribing one it was told about.
    line: picked?.line ?? null,
  };

  return {
    ...base,
    rows: [dictation],
    graphicsPack: null,
    startingSwitches: { cleanup: false, assistant: false },
    organizationRunsText: false,
    cloudAllowed: false,
  };
}

/**
 * Proceed: finishes onboarding and, once nothing can stop the finish, writes the
 * rows whose models are on disk, remembers the ones still downloading, and lets
 * those downloads carry on in the background, each row turning on as it lands.
 */
export async function proceedWithLocalSetup(
  plan: LocalSetupPlan,
  handOff: () => LocalSetupHandOff,
  finish: (beforeComplete: () => void) => Promise<void>,
  settings = {
    apply: applyLocalSetupSettings,
    remember: rememberPendingLocalSetupRows,
    activate: activatePendingLocalSetupModel,
  }
): Promise<void> {
  await finish(() => {
    const { ready, pending, graphicsPackPending, continueInBackground } = handOff();
    settings.apply(plan, ready);
    settings.remember(plan, pending, graphicsPackPending);
    continueInBackground((item) => settings.activate(item.id));
  });
}
