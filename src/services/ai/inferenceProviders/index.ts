import type { InferenceProvider } from "./types";
import { anthropicProvider } from "./anthropic";
import { geminiProvider } from "./gemini";
import { groqProvider } from "./groq";
import { localProvider } from "./local";
import { lanProvider } from "./lan";
import { openaiProvider } from "./openai";
import { tinfoilProvider } from "./tinfoil";
import { cortiProvider } from "./corti";

/**
 * FreeWhispr's cleanup-model providers: your own key (OpenAI-compatible and the
 * native ones), a local llama.cpp server, or a LAN endpoint. No first-party
 * cloud and no managed/enterprise providers.
 */
export const PROVIDER_REGISTRY: Readonly<Record<string, InferenceProvider>> = Object.freeze({
  openai: openaiProvider,
  custom: openaiProvider,
  openrouter: openaiProvider,
  anthropic: anthropicProvider,
  gemini: geminiProvider,
  groq: groqProvider,
  tinfoil: tinfoilProvider,
  corti: cortiProvider,
  local: localProvider,
  lan: lanProvider,
});

export type { InferenceProvider, ProviderContext, ProviderCallParams } from "./types";

// Whether a provider's AI-SDK client is wired to send image parts.
export const providerSupportsImages = (providerId: string | undefined): boolean =>
  !!(providerId && PROVIDER_REGISTRY[providerId]?.supportsImages);
