// ESM like providerHttpErrors.js: the settings sections the app can open, and
// where removed sections' deep links land now.
export const SETTINGS_TARGETS = Object.freeze(
  /** @type {const} */ (["llms", "speechToText", "privacyData"])
);

export const isSettingsTarget = (value) => SETTINGS_TARGETS.includes(value);

export const SECTION_ALIASES = Object.freeze({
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
});
