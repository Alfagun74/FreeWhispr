import { useTranslation } from "react-i18next";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRegistryVersion } from "../../hooks/useRegistryVersion";
import { FieldLabel, ProviderCheckField } from "../ui/ProviderCheckField";
import { ConnectionCheckAnnouncer } from "../ui/ConnectionCheckAnnouncer";
import { Button } from "../ui/button";
import { ProviderIcon } from "../ui/ProviderIcon";
import { Select, SelectContent, SelectItem, SelectTrigger } from "../ui/select";
import { useConnectionAutoCheck } from "../../hooks/useConnectionAutoCheck";
import { useSettingsStore } from "../../stores/settingsStore";
import { getDictationTranscriptionProviders } from "../../models/ModelRegistry";
import { pickDefaultModelId } from "../../models/providerDefaultModel";
import { isListedModel } from "../../models/legacyModels";
import { RESUME_DRAFT_PERSIST_DELAY_MS, type OnboardingByokDraft } from "./flow";
import { useDebouncedCallback } from "../../hooks/useDebouncedCallback";
import { isBlankByokDraft, resolveSavedByokConfig } from "./savedByokConfig";

/**
 * The card action runs on the same pill as the shell footer's primary (Figma
 * "Frame 25"): 40 tall, radius 38, Inter Medium 14/140%, on the onboarding
 * accent. Before this, each card carried its own hand-rolled
 * 32px-tall button — some on blue-500, some on neutral-950, all at regular
 * weight — so the step's own call to action read quieter than the Continue
 * button sitting right under it.
 */
function StepPrimaryAction({
  onClick,
  disabled = false,
  className = "",
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`h-9 rounded-[38px] px-5 text-sm ${className}`}
    >
      {children}
    </Button>
  );
}

/** The card each setup mode's step renders into. Top margin is per call site. */
const SETUP_CARD_BASE_CLASS =
  "mx-auto w-full rounded-[1.125rem] border border-[var(--onboarding-control-border)] bg-[var(--onboarding-surface)] text-[var(--onboarding-text-primary)]";

export const SETUP_CARD_CLASS = `${SETUP_CARD_BASE_CLASS} max-w-[30rem] px-3 py-4`;

/** The field trigger. Call sites that can be disabled add the disabled: variants. */
const SELECT_TRIGGER_CLASS =
  "h-9 rounded-xl border-[var(--onboarding-control-border)] bg-[var(--onboarding-surface-secondary)] px-3 text-xs text-[var(--onboarding-text-primary)]";

/**
 * The dropdown sheet, Figma "Onboarding / Frame 16": radius 17 on
 * light/surface-stroke, 12 pad, `0 3 7.3 #0000001F` shadow. Radix's viewport
 * carries its own 4px pad, which would stack with the panel's — zero it and let
 * the panel own the inset, so the rows run edge to edge inside it and the
 * scrollbar (styled in index.css) sits in the panel's gutter.
 *
 * The 12 of inset is split 6 here and 6 on the row, the same way
 * .onboarding-list-scroll splits its 4 with .onboarding-list-row: labels still
 * land 12 from the panel edge, and the 6 is the breathing room the row's hover
 * slab needs so it reads as a slab and not as a full-bleed band. Vertical drops
 * to 8 because the rows keep their own 12 at the ends now (see below).
 *
 * Every colour here is an --onboarding-* token rather than a literal, which is
 * what lets the panel follow the theme from out here: it portals to document.body,
 * outside .onboarding-canvas, and the token block in index.css is scoped to
 * `body:has(.onboarding-canvas)` for exactly this case. It used to carry `dark:`
 * copies of the light values instead, to pin the sheet light while onboarding was
 * light-only.
 */
const SELECT_PANEL_CLASS =
  "onboarding-select-panel rounded-[17px] border-[var(--onboarding-control-border)] bg-[var(--onboarding-surface)] px-1.5 py-2 text-[var(--onboarding-text-primary)] shadow-[0_3px_7.3px_0_rgba(0,0,0,0.12)] [&_[data-radix-select-viewport]]:p-0";

/**
 * A row from the same frame: 12 of vertical padding, 20px mark at gap 10, label
 * Inter Medium 16/140%.
 *
 * The dividers and the rounded hover slab live in `.onboarding-select-item`
 * (index.css) so they can behave the way .onboarding-list-row's do — hairlines
 * separate rows rather than bounding them, and a hovered row's slab swallows its
 * own rule and the next one's. Unlike the old `first:pt-0 last:pb-0`, the end rows
 * keep their padding: dropping it would leave the first and last slab shorter than
 * every other one. The panel's vertical inset absorbs that instead.
 *
 * The bg-transparent variants neutralise the base SelectItem's theme-bound fills
 * (`hover:bg-muted`, `dark:hover:bg-primary/8`), which resolve against the app
 * theme out here and would paint a square band behind the slab.
 */
const SELECT_ITEM_CLASS =
  "onboarding-select-item gap-2.5 rounded-none py-2.5 ps-1.5 pe-8 text-sm font-normal leading-[1.4] hover:bg-transparent focus:bg-transparent data-highlighted:bg-transparent dark:hover:bg-transparent dark:focus:bg-transparent dark:data-highlighted:bg-transparent [&>span:nth-child(2)]:w-full";

function providerCredential(provider: string, store: ReturnType<typeof useSettingsStore.getState>) {
  switch (provider) {
    case "openai":
      return { value: store.openaiApiKey, set: store.setOpenaiApiKey };
    case "gemini":
      return { value: store.geminiApiKey, set: store.setGeminiApiKey };
    case "groq":
      return { value: store.groqApiKey, set: store.setGroqApiKey };
    case "xai":
      return { value: store.xaiApiKey, set: store.setXaiApiKey };
    case "sarvam":
      return { value: store.sarvamApiKey, set: store.setSarvamApiKey };
    case "mistral":
      return { value: store.mistralApiKey, set: store.setMistralApiKey };
    case "openrouter":
      return { value: store.openrouterApiKey, set: store.setOpenrouterApiKey };
    case "tinfoil":
      return { value: store.tinfoilApiKey, set: store.setTinfoilApiKey };
    case "corti":
      return { value: store.cortiApiKey, set: store.setCortiApiKey };
    case "deepgram":
      return { value: store.deepgramApiKey, set: store.setDeepgramApiKey };
    case "assemblyai":
      return { value: store.assemblyaiApiKey, set: store.setAssemblyaiApiKey };
    case "elevenlabs":
      return { value: store.elevenlabsApiKey, set: store.setElevenlabsApiKey };
    default:
      return { value: "", set: (_value: string) => undefined };
  }
}

/**
 * Dictation's BYOK card: pick one of the hosted transcription providers, paste the
 * key, and the connection check decides whether Proceed unlocks. Local setup is a
 * different step, so there is no self-hosted endpoint here.
 */
export function ByokProviderStep({
  onConnectionChange,
  onProceed,
  resumeState,
  onResumeStateChange,
}: {
  onConnectionChange: (usable: boolean) => void;
  onProceed: () => void;
  resumeState?: OnboardingByokDraft | null;
  onResumeStateChange?: (state: OnboardingByokDraft) => void;
}) {
  const registryVersion = useRegistryVersion();
  const { t } = useTranslation();
  const store = useSettingsStore();
  const providers = useMemo(
    () => getDictationTranscriptionProviders(),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the catalog changes in place; its version is the signal
    [registryVersion]
  );
  // The session's draft wins; without one (onboarding was restarted, or an older
  // build left it blank) the step reopens on what the user already saved. The draft
  // never records keys, so they are read from the store.
  const [seed] = useState(() => {
    const saved = resolveSavedByokConfig(store);
    const hasDraft = Boolean(resumeState && !isBlankByokDraft(resumeState));
    const draft = hasDraft ? resumeState : saved?.draft;
    const providerData = providers.find((provider) => provider.id === draft?.selectedProvider);
    return {
      provider: providerData?.id ?? "",
      model: providerData?.models?.some((model) => model.id === draft?.selectedModel)
        ? (draft?.selectedModel ?? "")
        : pickDefaultModelId(providerData),
    };
  });
  const [selectedProvider, setSelectedProvider] = useState(seed.provider);
  const [selectedModel, setSelectedModel] = useState(seed.model);
  const [draftApiKey, setDraftApiKey] = useState(
    () => providerCredential(seed.provider, store).value
  );
  const [draftCortiClientId, setDraftCortiClientId] = useState(
    seed.provider === "corti" ? store.cortiClientId : ""
  );
  const [draftCortiClientSecret, setDraftCortiClientSecret] = useState(
    seed.provider === "corti" ? store.cortiClientSecret : ""
  );

  // The provider and model are persisted once per pause rather than per switch;
  // the flush covers the pending write this card drops when it unmounts.
  const latestByokDraft = useRef<OnboardingByokDraft | null>(null);
  const flushByokDraft = useCallback(() => {
    if (latestByokDraft.current) onResumeStateChange?.(latestByokDraft.current);
  }, [onResumeStateChange]);
  const persistByokDraft = useDebouncedCallback(flushByokDraft, RESUME_DRAFT_PERSIST_DELAY_MS);

  useEffect(() => {
    latestByokDraft.current = { selectedProvider, selectedModel };
    persistByokDraft();
  }, [persistByokDraft, selectedModel, selectedProvider]);

  useEffect(() => flushByokDraft, [flushByokDraft]);

  // Saved keys load asynchronously (initializeSettings), so an empty field takes its key
  // when it arrives; anything already in the field is kept.
  const savedKey = providerCredential(selectedProvider, store).value;
  const savedCortiClientId = selectedProvider === "corti" ? store.cortiClientId : "";
  const savedCortiClientSecret = selectedProvider === "corti" ? store.cortiClientSecret : "";
  useEffect(() => {
    if (savedKey) setDraftApiKey((current) => current || savedKey);
    if (savedCortiClientId) setDraftCortiClientId((current) => current || savedCortiClientId);
    if (savedCortiClientSecret) {
      setDraftCortiClientSecret((current) => current || savedCortiClientSecret);
    }
  }, [savedCortiClientId, savedCortiClientSecret, savedKey]);

  const currentProvider = providers.find((provider) => provider.id === selectedProvider);
  const models = currentProvider?.models ?? [];
  const visibleModel = selectedModel;

  const chooseProvider = (providerId: string) => {
    const provider = providers.find((item) => item.id === providerId);
    // Returning to the provider this card opened on restores its model: a legacy
    // one can't be picked again from the list.
    const fallbackModel =
      providerId === seed.provider && seed.model ? seed.model : pickDefaultModelId(provider);
    setSelectedProvider(providerId);
    setSelectedModel(fallbackModel);
    setDraftApiKey(providerCredential(providerId, store).value);
    setDraftCortiClientId(providerId === "corti" ? store.cortiClientId : "");
    setDraftCortiClientSecret(providerId === "corti" ? store.cortiClientSecret : "");
  };

  const isCortiTranscription = selectedProvider === "corti";
  const fieldsReady = isCortiTranscription
    ? Boolean(
        currentProvider &&
        draftCortiClientId.trim() &&
        draftCortiClientSecret.trim() &&
        visibleModel
      )
    : Boolean(currentProvider && visibleModel && draftApiKey.trim());

  const check = useConnectionAutoCheck({
    config: {
      scope: "transcription",
      provider: selectedProvider,
      apiKey: draftApiKey,
      model: visibleModel,
      clientId: isCortiTranscription ? draftCortiClientId : undefined,
      clientSecret: isCortiTranscription ? draftCortiClientSecret : undefined,
      environment: store.cortiEnvironment,
      tenant: store.cortiTenant,
    },
    ready: fieldsReady,
  });
  // A provider that gave no verdict (busy, slow or unreachable) refused nothing, so its
  // setup can be used; only a failure that faults it keeps Proceed locked.
  const usable = check.phase === "connected" || check.phase === "unverified";
  useEffect(() => {
    onConnectionChange(usable);
  }, [usable, onConnectionChange]);

  const commitAndProceed = () => {
    if (!currentProvider || !visibleModel) return;
    const credential = providerCredential(selectedProvider, store);
    if (isCortiTranscription) {
      store.setCortiClientId(draftCortiClientId);
      store.setCortiClientSecret(draftCortiClientSecret);
    } else {
      credential.set(draftApiKey);
    }
    store.setCloudTranscriptionForAllScopes({
      useLocalWhisper: false,
      cloudTranscriptionMode: "byok",
      cloudTranscriptionProvider: selectedProvider,
      cloudTranscriptionModel: selectedModel,
    });
    onProceed();
  };

  return (
    <section className={`mt-5 ${SETUP_CARD_CLASS}`}>
      <div className="mt-3 space-y-3">
        <label className="block">
          <FieldLabel>{t("onboarding.rehaul.provider.providerLabel")}</FieldLabel>
          <Select value={selectedProvider || undefined} onValueChange={chooseProvider}>
            <SelectTrigger
              className={`${SELECT_TRIGGER_CLASS} disabled:opacity-100 disabled:[&>svg]:hidden`}
            >
              {currentProvider ? (
                <div className="flex items-center gap-2">
                  <ProviderIcon provider={currentProvider.id} className="size-4" />
                  {currentProvider.name}
                </div>
              ) : (
                <span className="text-[var(--onboarding-text-secondary)]">
                  {t("onboarding.rehaul.provider.providerPlaceholder")}
                </span>
              )}
            </SelectTrigger>
            <SelectContent className={`max-h-[14.625rem] ${SELECT_PANEL_CLASS}`}>
              {providers.map((provider) => (
                <SelectItem key={provider.id} value={provider.id} className={SELECT_ITEM_CLASS}>
                  <span className="flex items-center gap-2.5">
                    <ProviderIcon provider={provider.id} className="size-5" />
                    <span>{provider.name}</span>
                    {provider.id === "corti" && (
                      <span className="ms-auto rounded bg-[color-mix(in_srgb,var(--onboarding-accent)_12%,transparent)] px-2 py-1 text-[0.625rem] text-[var(--onboarding-accent)]">
                        {t("onboarding.rehaul.provider.clinical")}
                      </span>
                    )}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>

        <label className="block">
          <FieldLabel>{t("onboarding.rehaul.provider.modelLabel")}</FieldLabel>
          <Select
            value={visibleModel || undefined}
            onValueChange={setSelectedModel}
            disabled={!selectedProvider}
          >
            <SelectTrigger
              className={`${SELECT_TRIGGER_CLASS} disabled:opacity-100 disabled:[&>svg]:hidden`}
            >
              {visibleModel ? (
                <span dir="ltr">
                  {models.find((model) => model.id === visibleModel)?.name ?? visibleModel}
                </span>
              ) : (
                <span className="text-[var(--onboarding-text-secondary)]">
                  {t("onboarding.rehaul.provider.modelPlaceholder")}
                </span>
              )}
            </SelectTrigger>
            <SelectContent className={`max-h-[14.625rem] ${SELECT_PANEL_CLASS}`}>
              {models
                .filter((model) => isListedModel(model, model.id === selectedModel))
                .map((model) => (
                  <SelectItem
                    key={model.id}
                    value={model.id}
                    disabled={model.legacy}
                    className={SELECT_ITEM_CLASS}
                  >
                    {model.name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </label>

        {currentProvider?.id === "elevenlabs" && (
          <p className="text-xs text-[var(--onboarding-text-secondary)]">
            {t("transcription.elevenlabs.keytermsNote")}
          </p>
        )}

        {isCortiTranscription ? (
          <div className="grid grid-cols-2 gap-2">
            <ProviderCheckField
              label={t("onboarding.rehaul.provider.clientId")}
              value={draftCortiClientId}
              onChange={(event) => setDraftCortiClientId(event.target.value)}
              autoComplete="off"
            />
            <ProviderCheckField
              label={t("onboarding.rehaul.provider.clientSecret")}
              check={check}
              invalidOn="credentialsRejected"
              type="password"
              value={draftCortiClientSecret}
              onChange={(event) => setDraftCortiClientSecret(event.target.value)}
              autoComplete="off"
            />
          </div>
        ) : (
          <ProviderCheckField
            label={t("onboarding.rehaul.provider.apiKey")}
            check={check}
            invalidOn="credentialsRejected"
            type="password"
            value={draftApiKey}
            onChange={(event) => setDraftApiKey(event.target.value)}
            placeholder={t("onboarding.rehaul.provider.apiKeyPlaceholder")}
            disabled={!selectedProvider}
            autoComplete="off"
            spellCheck={false}
          />
        )}

        <StepPrimaryAction onClick={commitAndProceed} disabled={!usable} className="mt-4! w-full">
          {t("onboarding.rehaul.provider.proceed")}
        </StepPrimaryAction>
      </div>

      <ConnectionCheckAnnouncer announcement={check.announcement} />
    </section>
  );
}
