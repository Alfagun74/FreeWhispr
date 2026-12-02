import { useCallback, useEffect, useState } from "react";
import type { PermissionGuideId } from "../../types/permissionGuide";
import {
  ONBOARDING_SESSION_KEY,
  createOnboardingSession,
  parseOnboardingSession,
  type OnboardingSession,
  type OnboardingSetupMode,
  type OnboardingStepId,
} from "./flow";

/**
 * A saved session from this flow resumes; one from an older version (or none at
 * all) starts the wizard from the first step, and the stale value is overwritten
 * by the first persist below.
 */
function readInitialSession(): OnboardingSession {
  if (typeof window === "undefined") return createOnboardingSession();
  return (
    parseOnboardingSession(localStorage.getItem(ONBOARDING_SESSION_KEY)) ??
    createOnboardingSession()
  );
}

export function useOnboardingSession() {
  const [session, setSession] = useState<OnboardingSession>(readInitialSession);

  useEffect(() => {
    localStorage.setItem(ONBOARDING_SESSION_KEY, JSON.stringify(session));
  }, [session]);

  const goTo = useCallback((stepId: OnboardingStepId) => {
    setSession((current) => {
      if (current.currentStepId === stepId) return current;
      return {
        ...current,
        currentStepId: stepId,
        history: [...current.history, current.currentStepId],
      };
    });
  }, []);

  const goBack = useCallback(() => {
    setSession((current) => {
      const history = [...current.history];
      const previous = history.pop();
      return previous ? { ...current, currentStepId: previous, history } : current;
    });
  }, []);

  const setSetupMode = useCallback((setupMode: OnboardingSetupMode) => {
    setSession((current) => ({ ...current, setupMode }));
  }, []);

  const setPermissionGuide = useCallback((permissionGuide: PermissionGuideId | null) => {
    setSession((current) => ({ ...current, permissionGuide }));
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem(ONBOARDING_SESSION_KEY);
  }, []);

  return {
    session,
    setSession,
    goTo,
    goBack,
    setSetupMode,
    setPermissionGuide,
    clearSession,
  };
}
