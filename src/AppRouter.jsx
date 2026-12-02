import React, { Suspense, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import App from "./App.jsx";
import { PermissionGuideOverlay } from "./components/onboarding/PermissionGuideOverlay";
import BackgroundModelDownloadTray from "./components/onboarding/BackgroundModelDownloadTray.tsx";
import { useControlPanelWindowDrag } from "./hooks/useControlPanelWindowDrag";
import { useTheme } from "./hooks/useTheme";
import { resolveMacAccessibilityReadiness } from "./utils/macAccessibilityReadiness.ts";
import { isControlPanelWindow } from "./utils/windowContext.ts";

const ControlPanel = React.lazy(() => import("./components/ControlPanel.tsx"));
const OnboardingFlow = React.lazy(() => import("./components/OnboardingFlow.tsx"));

/** Written by OnboardingFlow when the first-run wizard is finished. */
export const ONBOARDING_COMPLETED_KEY = "freewhispr.onboardingCompleted";

function isOnboardingCompleted() {
  try {
    if (localStorage.getItem(ONBOARDING_COMPLETED_KEY) === "true") return true;
    // A profile upgraded from an earlier build already knows the app.
    return localStorage.getItem("onboardingCompleted") === "true";
  } catch {
    return false;
  }
}

export default function AppRouter() {
  useTheme();
  const params = window.location.search;

  if (params.includes("permission-guide=true")) return <PermissionGuideOverlay />;

  return <MainApp />;
}

function MainApp() {
  const { t } = useTranslation();
  const isControlPanel = isControlPanelWindow();
  const [isLoading, setIsLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  // Covers every surface this window hosts: onboarding and the panel.
  useControlPanelWindowDrag(isControlPanel);

  useEffect(() => {
    const completed = isOnboardingCompleted();
    if (isControlPanel) {
      setShowOnboarding(!completed);
    } else if (!completed) {
      // Keep the dictation overlay hidden until onboarding shows it.
      window.electronAPI?.hideWindow?.();
    }
    setIsLoading(false);
    // Main waits for this renderer decision before showing the control panel,
    // so a fresh install never flashes at the full panel size first.
    if (isControlPanel) {
      void window.electronAPI?.setOnboardingWindowMode?.(completed ? "restore" : "compact");
    }
  }, [isControlPanel]);

  useEffect(() => {
    if (isLoading) return;
    // Main starts fail-closed and only releases global hotkeys once the normal
    // app is actually being shown.
    const normalAppVisible = !showOnboarding;
    void window.electronAPI?.setOnboardingActive?.(!normalAppVisible);
    let cancelled = false;
    void resolveMacAccessibilityReadiness({
      normalAppVisible,
      isControlPanel,
      isSignedIn: false,
      authSkipped: true,
    }).then((readiness) => {
      if (!cancelled && readiness) {
        window.electronAPI?.markMacAccessibilityFeaturesReady?.(readiness.expectedAccountScope);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isControlPanel, isLoading, showOnboarding]);

  const handleOnboardingComplete = () => {
    try {
      localStorage.setItem(ONBOARDING_COMPLETED_KEY, "true");
      localStorage.setItem("onboardingCompleted", "true");
    } catch {
      // Storage is best effort; the wizard still closes for this session.
    }
    setShowOnboarding(false);
  };

  if (isLoading) return <LoadingFallback message={t("common.loading")} />;

  if (isControlPanel && showOnboarding) {
    return (
      <Suspense fallback={<LoadingFallback message={t("common.loading")} />}>
        <OnboardingFlow onComplete={handleOnboardingComplete} />
        <BackgroundModelDownloadTray placement="onboarding" />
      </Suspense>
    );
  }

  return isControlPanel ? (
    <Suspense fallback={<LoadingFallback message={t("common.loading")} />}>
      <ControlPanel />
      <BackgroundModelDownloadTray />
    </Suspense>
  ) : (
    <App />
  );
}

function LoadingFallback({ message }) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="flex flex-col items-center gap-4 animate-[scale-in_300ms_ease-out]">
        <div className="w-7 h-7 rounded-full border-[2.5px] border-transparent border-t-primary animate-[spinner-rotate_0.8s_cubic-bezier(0.4,0,0.2,1)_infinite] motion-reduce:animate-none motion-reduce:border-t-muted-foreground motion-reduce:opacity-50" />
        {message && (
          <p className="text-[13px] font-medium text-muted-foreground dark:text-foreground/60 tracking-[-0.01em]">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
