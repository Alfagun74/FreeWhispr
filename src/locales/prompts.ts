import dePrompts from "./de/prompts.json";
import enPrompts from "./en/prompts.json";

export interface PromptBundle {
  cleanupPrompt: string;
  fullPrompt: string;
  dictionarySuffix: string;
  screenContextSuffix: string;
  translatePrompt: string;
}

export const en: PromptBundle = enPrompts;
export const de: PromptBundle = dePrompts;

export const PROMPTS_BY_LOCALE = {
  en,
  de,
} as const;
