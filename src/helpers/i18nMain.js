const i18next = require("i18next");

const enTranslation = require("../locales/en/translation.json");
const deTranslation = require("../locales/de/translation.json");
const enPrompts = require("../locales/en/prompts.json");
const dePrompts = require("../locales/de/prompts.json");

/** FreeWhispr ships English and German. */
const SUPPORTED_UI_LANGUAGES = ["en", "de"];

function normalizeUiLanguage(language) {
  const base = (language || "").trim().toLowerCase().split(/[-_]/)[0];
  return SUPPORTED_UI_LANGUAGES.includes(base) ? base : "en";
}

const i18nMain = i18next.createInstance();

void i18nMain.init({
  initAsync: false,
  resources: {
    en: {
      translation: enTranslation,
      prompts: enPrompts,
    },
    de: {
      translation: deTranslation,
      prompts: dePrompts,
    },
  },
  lng: normalizeUiLanguage(process.env.UI_LANGUAGE),
  fallbackLng: "en",
  ns: ["translation", "prompts"],
  defaultNS: "translation",
  interpolation: {
    escapeValue: false,
  },
  returnEmptyString: false,
  returnNull: false,
});

function changeLanguage(language) {
  const normalized = normalizeUiLanguage(language);

  if (i18nMain.language !== normalized) {
    void i18nMain.changeLanguage(normalized);
  }

  return normalized;
}

module.exports = {
  i18nMain,
  changeLanguage,
  normalizeUiLanguage,
  SUPPORTED_UI_LANGUAGES,
};
