/**
 * The one first-run marker FreeWhispr keeps. An earlier build wrote several
 * overlapping keys (`onboardingCompleted`, `authenticationSkipped`, `skipAuth`)
 * and read whichever existed; those are treated as done once and then removed.
 */
export const ONBOARDING_COMPLETED_KEY = "freewhispr.onboardingCompleted";

/** Keys an earlier profile could carry. Checked once, then cleaned up. */
export const LEGACY_ONBOARDING_KEYS = [
  "onboardingCompleted",
  "authenticationSkipped",
  "skipAuth",
  "onboardingSessionV2",
  "onboardingCurrentStep",
  "localSetupPending",
] as const;

export function isOnboardingCompleted(): boolean {
  try {
    if (localStorage.getItem(ONBOARDING_COMPLETED_KEY) === "true") return true;
    for (const key of LEGACY_ONBOARDING_KEYS) {
      if (localStorage.getItem(key) !== null) return true;
    }
    return false;
  } catch {
    // Storage can throw in a sandboxed renderer; treat it as "not onboarding
    // again", so a broken store never traps the user in the wizard.
    return true;
  }
}

export function markOnboardingCompleted(): void {
  try {
    localStorage.setItem(ONBOARDING_COMPLETED_KEY, "true");
    for (const key of LEGACY_ONBOARDING_KEYS) localStorage.removeItem(key);
  } catch {
    // Best effort: the wizard still closes for this session.
  }
}

export function clearOnboardingCompleted(): void {
  try {
    localStorage.removeItem(ONBOARDING_COMPLETED_KEY);
    for (const key of LEGACY_ONBOARDING_KEYS) localStorage.removeItem(key);
  } catch {
    // Ignore.
  }
}
