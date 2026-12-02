/**
 * Picks the BYO API key for a hosted transcription provider. This is the one
 * piece of the old upload/file-transcription service the dictation path needs.
 */
export interface TranscriptionApiKeys {
  openaiApiKey?: string;
  groqApiKey?: string;
  xaiApiKey?: string;
  sarvamApiKey?: string;
  mistralApiKey?: string;
  geminiApiKey?: string;
  tinfoilApiKey?: string;
  deepgramApiKey?: string;
  assemblyaiApiKey?: string;
  elevenlabsApiKey?: string;
  openrouterApiKey?: string;
  cortiApiKey?: string;
  customTranscriptionApiKey?: string;
}

export function getTranscriptionApiKey(provider: string, keys: TranscriptionApiKeys): string {
  switch (provider) {
    case "openai":
      return keys.openaiApiKey || "";
    case "groq":
      return keys.groqApiKey || "";
    case "xai":
      return keys.xaiApiKey || "";
    case "sarvam":
      return keys.sarvamApiKey || "";
    case "mistral":
      return keys.mistralApiKey || "";
    case "gemini":
      return keys.geminiApiKey || "";
    case "tinfoil":
      return keys.tinfoilApiKey || "";
    case "deepgram":
      return keys.deepgramApiKey || "";
    case "assemblyai":
      return keys.assemblyaiApiKey || "";
    case "elevenlabs":
      return keys.elevenlabsApiKey || "";
    case "openrouter":
      return keys.openrouterApiKey || "";
    case "corti":
      return keys.cortiApiKey || "";
    case "custom":
      return keys.customTranscriptionApiKey || "";
    default:
      return "";
  }
}
