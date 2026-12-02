import deTranslation from "./de/translation.json";
import enTranslation from "./en/translation.json";

export const TRANSLATIONS_BY_LOCALE = {
  en: enTranslation,
  de: deTranslation,
} as const;
