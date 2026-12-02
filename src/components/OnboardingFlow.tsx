import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import OnboardingShell, { OnboardingStepHeader } from "./onboarding/OnboardingShell";
import CompactPermissionsStep from "./onboarding/CompactPermissionsStep";
import LanguageSelectionStep from "./onboarding/LanguageSelectionStep";
import ShortcutSetupStep from "./onboarding/ShortcutSetupStep";
import SetupChoiceStep from "./onboarding/SetupChoiceStep";
import { ByokProviderStep } from "./onboarding/ProviderSetupStep";
import {
  LocalSetupStep,
  LocalSetupStepPlaceholder,
  LocalSetupSubtitlePlaceholder,
} from "./onboarding/LocalSetupStep";
import { planLocalSetup, proceedWithLocalSetup } from "./onboarding/localSetupFlow";
import { localSetupComputerName, localSetupLanguageLabel } from "./onboarding/localSetupLabels";
import { useLocalSetupSpace } from "./onboarding/useLocalSetupSpace";
import { AlertDialog } from "./ui/dialog";
import { useToast } from "./ui/useToast";
import { usePermissions } from "../hooks/usePermissions";
import { useClipboard } from "../hooks/useClipboard";
import { useSettings } from "../hooks/useSettings";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useHotkeyRegistration } from "../hooks/useHotkeyRegistration";
import { useHotkeyModeInfo } from "../hooks/useHotkeyModeInfo";
import { useComputerProfile } from "../hooks/useComputerProfile";
import { localSetupMinimumSpaceGb, type LocalSetupPlan } from "../config/localSetup";
import type { LocalSetupHandOff } from "./onboarding/useLocalSetupDownloads";
import { getDefaultHotkey, parseHotkeyList, serializeHotkeyList } from "../utils/hotkeys";
import {
  getRecommendedDictationHotkeys,
  resolveOnboardingDictationHotkey,
} from "./onboarding/hotkeyPresentation";
import { getValidationMessage } from "../utils/hotkeyValidator";
import { getPlatform } from "../utils/platform";
import { ACCESSIBILITY_SKIPPED_KEY } from "../utils/permissions";
import { markOnboardingCompleted } from "../lib/onboardingStorage";
import {
  COMPACT_STEPS,
  getNextOnboardingStep,
  getOnboardingProgress,
  getOnboardingRoute,
  getOnboardingWindowMode,
  reconcileStepWithRoute,
  shouldInitializeMacAccessibilityFeatures,
  type OnboardingByokDraft,
  type OnboardingCompletionMode,
} from "./onboarding/flow";
import { useOnboardingSession } from "./onboarding/useOnboardingSession";
import { usePermissionGuide } from "./onboarding/usePermissionGuide";
import {
  requestMicrophoneForGuide,
  type GuidePermission,
} from "./onboarding/permissionGuideController";
import { discardPendingLocalSetup } from "./onboarding/pendingLocalModels";
import { ActivationModeSelector } from "./ui/ActivationModeSelector";
import LinuxPttSetupInfo from "./ui/LinuxPttSetupInfo";
import logger from "../utils/logger";

interface OnboardingFlowProps {
  onComplete: (options?: { openSettings?: boolean; setupMode?: OnboardingCompletionMode }) => void;
}

/**
 * FreeWhispr's first-run wizard: permissions → spoken languages → dictation
 * hotkey → setup choice → (BYOK provider | local whisper.cpp) → done. There is no
 * account, workspace, plan, cloud or assistant branch to walk.
 */
export default function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const { t, i18n } = useTranslation();
  const platform = getPlatform();
  // Read as onboarding opens, so it has long landed by the local setup step.
  const computerProfile = useComputerProfile();
  const settings = useSettings();
  const { session, setSession, goTo, goBack, setSetupMode, setPermissionGuide, clearSession } =
    useOnboardingSession();

  const [dictationHotkey, setDictationHotkey] = useState(() =>
    resolveOnboardingDictationHotkey({
      platform,
      savedHotkey: parseHotkeyList(settings.dictationKey)[0] ?? "",
      platformDefault: getDefaultHotkey(),
      confirmed: session.resume.dictationHotkeyConfirmed,
    })
  );
  // Seeded from main rather than getDefaultHotkey(): main already knows when the
  // platform default can't bind (GNOME/X11 reject modifier-only combos) and
  // registered a fallback instead — recommending the unregistrable default would
  // make every confirm of it fail.
  const [recommendedDictationHotkey, setRecommendedDictationHotkey] = useState(getDefaultHotkey);
  const [stageReady, setStageReady] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);
  const { toast, dismiss } = useToast();
  const dismissRef = useRef(dismiss);
  dismissRef.current = dismiss;
  const fatalErrorToastRef = useRef<string | null>(null);
  // An error stays up until the next attempt replaces or clears it.
  const showFatalError = useCallback(
    (message: string | null) => {
      if (fatalErrorToastRef.current) dismissRef.current(fatalErrorToastRef.current);
      fatalErrorToastRef.current = message
        ? toast({ description: message, variant: "destructive", duration: 0 })
        : null;
    },
    [toast]
  );
  useEffect(() => () => showFatalError(null), [showFatalError]);
  const [permissionAlert, setPermissionAlert] = useState<{
    title: string;
    description: string;
  } | null>(null);
  const [, setAccessibilitySkipped] = useLocalStorage(ACCESSIBILITY_SKIPPED_KEY, false);

  const setDictationHotkeyConfirmed = useCallback(
    (confirmed: boolean) => {
      setSession((current) => ({
        ...current,
        resume: { ...current.resume, dictationHotkeyConfirmed: confirmed },
      }));
    },
    [setSession]
  );

  useClipboard((dialog) =>
    setPermissionAlert({ title: dialog.title, description: dialog.description })
  );
  const {
    supportsPushToTalk,
    pushToTalkUnavailableReason,
    linuxInputAccessDenied,
    loaded: hotkeyModeLoaded,
  } = useHotkeyModeInfo("onboarding", dictationHotkey);
  const { activationMode, setActivationMode } = settings;

  // The local setup's picks; null until the computer read lands (see planLocalSetup),
  // and the step shows its empty frame meanwhile.
  const computedLocalSetupPlan = useMemo(
    () =>
      planLocalSetup({
        profile: computerProfile,
        spokenLanguages: settings.spokenLanguages,
        whisperModel: settings.whisperModel,
      }),
    [computerProfile, settings.spokenLanguages, settings.whisperModel]
  );
  // A rebuild (languages changed, profile landed) must not take a built plan away
  // mid-download: the last plan stands until the new one exists.
  const [latchedLocalSetupPlan, setLatchedLocalSetupPlan] = useState<LocalSetupPlan | null>(null);
  if (computedLocalSetupPlan && computedLocalSetupPlan !== latchedLocalSetupPlan) {
    setLatchedLocalSetupPlan(computedLocalSetupPlan);
  }
  const localSetupPlan = computedLocalSetupPlan ?? latchedLocalSetupPlan;

  const route = useMemo(
    () => getOnboardingRoute({ setupMode: session.setupMode }),
    [session.setupMode]
  );
  const currentStepId = reconcileStepWithRoute(session.currentStepId, route);

  // The space the Local card quotes: dictation alone, with the room its download
  // reserves to unpack. Read once as onboarding opens, so the card's figure is ready
  // when it shows; it is read again on focus only around the choice.
  const { space: localSetupSpace } = useLocalSetupSpace(
    currentStepId === "setup-choice" || currentStepId === "local-setup"
  );
  const localSpaceGb = useMemo(() => {
    if (!localSetupPlan || !localSetupSpace) return undefined;
    return localSetupMinimumSpaceGb(localSetupPlan, localSetupSpace.factors);
  }, [localSetupPlan, localSetupSpace]);

  const compact = COMPACT_STEPS.has(currentStepId);
  const windowMode = getOnboardingWindowMode(currentStepId);

  const permissions = usePermissions(
    (dialog) => setPermissionAlert({ title: dialog.title, description: dialog.description }),
    {
      macAccessibilityChecksEnabled: shouldInitializeMacAccessibilityFeatures(currentStepId),
    }
  );
  const openSettings =
    (open: () => Promise<{ success: boolean; error?: string }>) => async (): Promise<void> => {
      const result = await open();
      if (!result.success) throw new Error(result.error);
    };
  const openMicrophoneSettings = openSettings(window.electronAPI.openMicrophoneSettings);
  const openAccessibilitySettings = openSettings(window.electronAPI.openAccessibilitySettings);
  const guideRows: GuidePermission[] = [
    {
      id: "microphone",
      request: async () => {
        const result = await requestMicrophoneForGuide({
          requestAccess: window.electronAPI.requestMicrophoneAccess,
          checkAccess: window.electronAPI.checkMicrophoneAccess,
          openSettings: openMicrophoneSettings,
        });
        permissions.setMicPermissionGranted(result.granted);
      },
      check: async () => {
        const result = await window.electronAPI.checkMicrophoneAccess();
        permissions.setMicPermissionGranted(result.granted);
        return result;
      },
      openSettings: openMicrophoneSettings,
    },
    {
      id: "accessibility",
      request: openAccessibilitySettings,
      check: async () => {
        const granted = await window.electronAPI.checkAccessibilityPermission(true);
        permissions.setAccessibilityPermissionGranted(granted);
        return { granted };
      },
      openSettings: openAccessibilitySettings,
    },
  ];
  // The helper overlay is a macOS window; the mic/accessibility rows are the only
  // grants a dictation-only first run needs.
  const guideReady = platform === "darwin";
  const permissionGuide = usePermissionGuide({
    enabled: currentStepId === "permissions" && guideReady,
    progress: session.permissionGuide,
    save: setPermissionGuide,
    dismissed: () => undefined,
    rows: guideRows,
  });

  useEffect(() => {
    if (currentStepId !== "permissions" && session.permissionGuide) setPermissionGuide(null);
  }, [currentStepId, session.permissionGuide, setPermissionGuide]);

  const updateByokDraft = useCallback(
    (draft: OnboardingByokDraft) => {
      if (currentStepId !== "byok-dictation") return;
      setSession((current) => ({
        ...current,
        resume: { ...current.resume, byok: draft },
      }));
    },
    [currentStepId, setSession]
  );

  // New users default to hold-to-talk, but only where no mode was ever chosen
  // (the store's "tap" is a fallback) and once main has confirmed this desktop
  // supports it — the hook's placeholder says yes on every platform.
  useEffect(() => {
    if (currentStepId !== "dictation-hotkey" || !hotkeyModeLoaded) return;
    if (supportsPushToTalk && localStorage.getItem("activationMode") === null) {
      setActivationMode("push");
    }
  }, [currentStepId, hotkeyModeLoaded, setActivationMode, supportsPushToTalk]);

  useEffect(() => {
    if (session.currentStepId !== currentStepId) {
      setSession((current) => ({ ...current, currentStepId }));
    }
  }, [currentStepId, session.currentStepId, setSession]);

  // AppRouter releases this only after it has committed the normal app. Keeping
  // the gate active across this component's unmount prevents a one-frame flash
  // of the dictation pill or another normal-app overlay at completion/error.
  useEffect(() => {
    void window.electronAPI?.setOnboardingActive?.(true);
  }, []);

  useEffect(() => {
    void window.electronAPI?.setOnboardingWindowMode?.(windowMode);
  }, [windowMode]);

  useEffect(() => {
    if (platform === "darwin" && shouldInitializeMacAccessibilityFeatures(currentStepId)) {
      window.electronAPI?.markMacAccessibilityFeaturesReady?.();
    }
  }, [currentStepId, platform]);

  useEffect(() => {
    setStageReady(false);
  }, [currentStepId]);

  // Track main's actual registration: the platform default may be unregistrable
  // (GNOME gsettings and X11 reject modifier-only combos like Control+Super), in
  // which case main silently registered FALLBACK_HOTKEYS instead. Recommend and
  // teach the key that really works, not the one that always errors.
  useEffect(() => {
    let cancelled = false;
    void window.electronAPI
      ?.getEffectiveDefaultHotkey?.()
      .then((key) => {
        const effective = key && parseHotkeyList(key)[0];
        if (cancelled || !effective) return;
        setRecommendedDictationHotkey(effective);
        // finalizeOnboarding registers dictationHotkey without further input on
        // routes that never show the hotkey step, so an unregistrable renderer
        // default has to be replaced here, not just in the recommendation.
        setDictationHotkey((current) => (current === getDefaultHotkey() ? effective : current));
      })
      .catch((error) =>
        logger.warn("Failed to read effective default hotkey", { error }, "onboarding")
      );
    const unsubscribe = window.electronAPI?.onHotkeyFallbackUsed?.((data) => {
      const fallback = parseHotkeyList(data?.fallback)[0];
      if (!fallback) return;
      setDictationHotkey(fallback);
      setRecommendedDictationHotkey(fallback);
    });
    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);

  const withExtraDictationHotkeys = useCallback(
    (primary: string) =>
      serializeHotkeyList([primary, ...parseHotkeyList(settings.dictationKey).slice(1)]),
    [settings.dictationKey]
  );

  const hotkeyErrorRef = useRef<string | null>(null);
  const { registerHotkey, isRegistering } = useHotkeyRegistration({
    onSuccess: (registered) => {
      const primary = parseHotkeyList(registered)[0] || registered;
      setDictationHotkey(primary);
      settings.setDictationKey(registered);
    },
    onError: (message) => {
      hotkeyErrorRef.current = message;
    },
    showSuccessToast: false,
    showErrorToast: false,
  });

  const validateDictationHotkey = useCallback(
    (value: string) => getValidationMessage(value, platform),
    [platform]
  );

  const confirmDictationHotkey = useCallback(
    async (value: string) => {
      // A key the OS cannot see released falls back to Tap rather than failing
      // the pick; the card below shows Hold disabled with the reason.
      if (activationMode === "push") {
        const info = await window.electronAPI?.getHotkeyModeInfo?.(value);
        if (info && !info.supportsPushToTalk) setActivationMode("tap");
      }
      hotkeyErrorRef.current = null;
      const registered = await registerHotkey(withExtraDictationHotkeys(value));
      return registered ? null : (hotkeyErrorRef.current ?? t("onboarding.rehaul.hotkey.inUse"));
    },
    [activationMode, registerHotkey, setActivationMode, t, withExtraDictationHotkeys]
  );

  const finalizeOnboarding = useCallback(
    // beforeComplete runs once nothing else can stop the finish, so its writes never
    // outlive a failed one.
    async (mode: OnboardingCompletionMode, beforeComplete?: () => void) => {
      if (isFinishing) return;
      setIsFinishing(true);
      showFatalError(null);
      try {
        const registered = await registerHotkey(withExtraDictationHotkeys(dictationHotkey));
        if (!registered) {
          showFatalError(t("onboarding.hotkey.couldNotRegisterDescription"));
          return;
        }

        await window.electronAPI?.saveAllKeysToEnv?.();
        await window.electronAPI?.markBundleMigrated?.();
        await window.electronAPI?.setOnboardingWindowMode?.("restore");

        // An older build's pending pick never reaches the tray; the local route
        // remembers its own rows still downloading in beforeComplete.
        discardPendingLocalSetup();
        beforeComplete?.();

        clearSession();
        markOnboardingCompleted();
        onComplete({ setupMode: mode });
      } catch (error) {
        logger.error("Failed to finish onboarding", { error }, "onboarding");
        showFatalError(t("common.unknownError"));
      } finally {
        setIsFinishing(false);
      }
    },
    [
      clearSession,
      dictationHotkey,
      isFinishing,
      onComplete,
      registerHotkey,
      showFatalError,
      t,
      withExtraDictationHotkeys,
    ]
  );

  // The local setup step owns its forward action: its Proceed finishes onboarding,
  // writing the settings for the rows whose models are on disk as it does.
  const proceedLocalSetup = useCallback(
    async (handOff: () => LocalSetupHandOff) => {
      if (!localSetupPlan) return;
      await proceedWithLocalSetup(localSetupPlan, handOff, (beforeComplete) =>
        finalizeOnboarding("local", beforeComplete)
      );
    },
    [finalizeOnboarding, localSetupPlan]
  );

  const handleSetupSelection = useCallback(
    (mode: OnboardingCompletionMode) => {
      setSetupMode(mode);
      const next = getNextOnboardingStep("setup-choice", getOnboardingRoute({ setupMode: mode }));
      if (next) goTo(next);
    },
    [goTo, setSetupMode]
  );

  const continueFromCurrentStep = useCallback(async () => {
    // An error from an earlier failed attempt must not outlive the retry.
    showFatalError(null);
    if (currentStepId === "permissions") {
      if (platform === "darwin" && !permissions.accessibilityPermissionGranted) {
        setAccessibilitySkipped(true);
      }
    } else if (currentStepId === "languages") {
      settings.setPreferredLanguage(
        settings.spokenLanguages.length === 1 ? settings.spokenLanguages[0] : "auto"
      );
    } else if (currentStepId === "dictation-hotkey") {
      const registered = await registerHotkey(withExtraDictationHotkeys(dictationHotkey));
      if (!registered) {
        showFatalError(t("onboarding.hotkey.couldNotRegisterDescription"));
        return;
      }
      setDictationHotkeyConfirmed(true);
    }

    const next = getNextOnboardingStep(currentStepId, route);
    if (next) {
      goTo(next);
      return;
    }

    if (session.setupMode) await finalizeOnboarding(session.setupMode);
  }, [
    currentStepId,
    dictationHotkey,
    finalizeOnboarding,
    goTo,
    permissions.accessibilityPermissionGranted,
    platform,
    registerHotkey,
    route,
    session.setupMode,
    setAccessibilitySkipped,
    setDictationHotkeyConfirmed,
    settings,
    showFatalError,
    t,
    withExtraDictationHotkeys,
  ]);

  const canContinue = (() => {
    switch (currentStepId) {
      case "languages":
        return settings.spokenLanguages.length > 0;
      case "dictation-hotkey":
        return session.resume.dictationHotkeyConfirmed;
      case "byok-dictation":
        return stageReady;
      default:
        return true;
    }
  })();

  const renderStep = () => {
    switch (currentStepId) {
      case "permissions":
        return (
          <CompactPermissionsStep
            permissions={permissions}
            guide={{ ...permissionGuide, ready: guideReady }}
            onBack={session.history.length > 0 ? goBack : undefined}
            onContinue={() => void continueFromCurrentStep()}
          />
        );

      case "languages":
        return (
          <div className="flex h-full min-h-0 w-full flex-col pt-1">
            <OnboardingStepHeader
              title={t("onboarding.rehaul.languages.title")}
              titleLines={[
                t("onboarding.rehaul.languages.titleLineOne"),
                t("onboarding.rehaul.languages.titleLineTwo"),
              ]}
              description={t("onboarding.rehaul.languages.description")}
            />
            <LanguageSelectionStep
              selected={settings.spokenLanguages}
              onChange={settings.setSpokenLanguages}
              searchPlaceholder={t("languageSelector.searchPlaceholder")}
              noResultsLabel={t("languageSelector.noLanguagesFound")}
              selectedLabel={t("onboarding.rehaul.languages.title")}
            />
          </div>
        );

      case "dictation-hotkey":
        return (
          <div className="flex h-full min-h-0 w-full flex-col pt-2">
            <OnboardingStepHeader
              title={t("onboarding.rehaul.dictationHotkey.title")}
              titleLines={[
                t("onboarding.rehaul.dictationHotkey.titleLineOne"),
                t("onboarding.rehaul.dictationHotkey.titleLineTwo"),
              ]}
              description={t("onboarding.rehaul.dictationHotkey.description")}
            />
            <ShortcutSetupStep
              value={dictationHotkey}
              initiallyConfirmed={session.resume.dictationHotkeyConfirmed}
              onChange={(value) => {
                setDictationHotkey(value);
                setDictationHotkeyConfirmed(true);
              }}
              onClearSelection={() => {
                setDictationHotkey("");
                setDictationHotkeyConfirmed(false);
              }}
              recommended={getRecommendedDictationHotkeys(platform, recommendedDictationHotkey)}
              captureLabel={t("onboarding.rehaul.hotkey.capture")}
              recommendedLabel={t("common.recommended")}
              chooseAnotherLabel={t("onboarding.rehaul.hotkey.chooseAnother")}
              validate={validateDictationHotkey}
              onConfirm={confirmDictationHotkey}
            />
            <div className="mx-auto mt-8 w-full max-w-md rounded-2xl border border-[var(--onboarding-control-border)] bg-[var(--onboarding-surface)] px-4 py-3">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0 text-start">
                  <p className="text-sm font-medium leading-5 text-[var(--onboarding-text-primary)]">
                    {t("onboarding.rehaul.dictationHotkey.activation")}
                  </p>
                  <p className="text-sm leading-5 text-[var(--onboarding-text-secondary)]">
                    {t(
                      activationMode === "push"
                        ? "onboarding.activation.holdDescription"
                        : "onboarding.activation.tapDescription"
                    )}
                  </p>
                </div>
                <ActivationModeSelector
                  variant="onboarding"
                  value={activationMode}
                  onChange={setActivationMode}
                  pushDisabledReason={pushToTalkUnavailableReason ?? undefined}
                />
              </div>
              {/* Denied input access gets the setup box below instead. */}
              {pushToTalkUnavailableReason && !linuxInputAccessDenied && (
                <p className="mt-2 text-start text-xs leading-[1.4] text-[var(--onboarding-text-secondary)]">
                  {pushToTalkUnavailableReason}
                </p>
              )}
              {platform === "linux" && (activationMode === "push" || linuxInputAccessDenied) && (
                <LinuxPttSetupInfo isAvailable={!linuxInputAccessDenied} />
              )}
            </div>
          </div>
        );

      case "setup-choice":
        return (
          <div className="h-full w-full pt-2">
            <OnboardingStepHeader
              title={t("onboarding.rehaul.setupChoice.title")}
              titleLines={[
                t("onboarding.rehaul.setupChoice.titleLineOne"),
                t("onboarding.rehaul.setupChoice.titleLineTwo"),
              ]}
              description={t("onboarding.rehaul.setupChoice.description")}
            />
            <SetupChoiceStep localSpaceGb={localSpaceGb} onSelect={handleSetupSelection} />
          </div>
        );

      case "byok-dictation":
        return (
          <div className="h-full w-full pt-2">
            <div>
              <OnboardingStepHeader
                title={t("onboarding.rehaul.provider.title")}
                description={t("onboarding.rehaul.provider.description")}
                descriptionLines={[
                  t("onboarding.rehaul.provider.descriptionLineOne"),
                  t("onboarding.rehaul.provider.descriptionLineTwo"),
                ]}
                wideTitle
              />
            </div>
            <ByokProviderStep
              onConnectionChange={setStageReady}
              onProceed={() => void continueFromCurrentStep()}
              resumeState={session.resume.byok}
              onResumeStateChange={updateByokDraft}
            />
          </div>
        );

      case "local-setup":
        return (
          <div className="h-full w-full pt-2">
            <OnboardingStepHeader
              title={t("onboarding.rehaul.localSetup.title")}
              wideTitle
              description={
                localSetupPlan ? (
                  t("onboarding.rehaul.localSetup.subtitle", {
                    computer: localSetupComputerName(localSetupPlan.profile, t),
                    language: localSetupLanguageLabel(localSetupPlan.languageTags, i18n.language),
                  })
                ) : (
                  <LocalSetupSubtitlePlaceholder />
                )
              }
            />
            {/* The computer read finishes long before anyone gets here; until it
                does, the card's frame holds its place. */}
            {localSetupPlan ? (
              <LocalSetupStep
                plan={localSetupPlan}
                onProceed={(handOff) => void proceedLocalSetup(handOff)}
              />
            ) : (
              <LocalSetupStepPlaceholder />
            )}
          </div>
        );
    }
  };

  const showsContinue = currentStepId === "languages" || currentStepId === "dictation-hotkey";

  return (
    <>
      <OnboardingShell
        compact={compact}
        stepKey={currentStepId}
        // History is the only Back gate, so users can return from languages, the
        // setup choice, or a setup branch.
        onBack={!compact && session.history.length > 0 ? goBack : undefined}
        // Back while Proceed finishes would leave a step that has already been
        // committed (local setup's downloads cancel as it unmounts).
        backDisabled={isFinishing}
        onContinue={showsContinue ? () => void continueFromCurrentStep() : undefined}
        continueLabel={t("common.continue")}
        continueDisabled={!canContinue}
        continueLoading={isFinishing || isRegistering}
        progress={getOnboardingProgress(currentStepId, route)}
        // Label Back only when it is the sole footer action.
        showBackLabel={!showsContinue}
      >
        {renderStep()}
      </OnboardingShell>

      <AlertDialog
        open={permissionAlert !== null}
        onOpenChange={(open) => !open && setPermissionAlert(null)}
        title={permissionAlert?.title ?? ""}
        description={permissionAlert?.description}
        onOk={() => setPermissionAlert(null)}
      />
    </>
  );
}
