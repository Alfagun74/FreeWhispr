/**
 * FreeWhispr has no managed/enterprise transcription. The dictation path asks
 * these questions before choosing a route; the answers are always "personal".
 */
export type ManagedTranscriptionResolution = null;

export function canUseAssemblyAiRewrite(): boolean {
  return false;
}

export function allowsPersonalDictationCleanup(): boolean {
  return true;
}

export function isByokTranscriptionModelAllowed(_provider: string, _model?: string): boolean {
  return true;
}

export function isManagedTranscriptionActive(): boolean {
  return false;
}

export function getManagedTranscriptionResolution(): ManagedTranscriptionResolution {
  return null;
}
