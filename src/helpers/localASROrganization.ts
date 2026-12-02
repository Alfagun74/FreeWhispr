import { registryData as modelData } from "../models/registryData.js";

const catalog = (): typeof modelData.parakeetModels => modelData.parakeetModels;

/**
 * FreeWhispr's local dictation is whisper.cpp only, so the picker offers one
 * local organisation. The registry still carries the upstream parakeet entries;
 * nothing routes to them any more.
 */
export const LOCAL_ASR_ORGANIZATIONS = [{ id: "whisper", name: "Whisper" }];

export function getASRModelOrganization(modelId: string): string {
  return (
    catalog()[modelId]?.organization?.id ||
    (catalog()[modelId]?.modelType === "cohere-transcribe" ? "cohere" : "whisper")
  );
}

// Organization labels are separate from the existing installation/IPC backend.
export function getSelectedASROrganization(backend: string, modelId: string): string {
  return backend === "whisper" ? "whisper" : getASRModelOrganization(modelId);
}

/** Kept for the picker's dormant branches; FreeWhispr never selects these. */
export function usesParakeetManager(organizationId: string): boolean {
  return organizationId === "oruk" || organizationId === "nvidia" || organizationId === "cohere";
}
