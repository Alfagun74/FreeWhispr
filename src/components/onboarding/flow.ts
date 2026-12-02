import type { PermissionGuideId } from "../../types/permissionGuide";

/**
 * Resume key for the first-run wizard. The completion marker is owned by
 * src/lib/onboardingStorage.ts; this key only lets an interrupted wizard pick up
 * where it stopped, so a profile that carries it has not finished onboarding.
 *
 * The key intentionally differs from the legacy "onboardingSessionV2": that key
 * is one of the old completion markers onboardingStorage treats as
 * "already onboarded", so writing it here would end the wizard on next launch.
 */
export const ONBOARDING_SESSION_KEY = "freewhispr.onboardingSession";
export const ONBOARDING_FLOW_VERSION = 3;

/**
 * Resume drafts hold typed fields, and every write persists the whole session, so
 * the steps that own a text input write once per pause rather than per keystroke.
 */
export const RESUME_DRAFT_PERSIST_DELAY_MS = 400;

export type OnboardingStepId =
  | "permissions"
  | "languages"
  | "dictation-hotkey"
  | "setup-choice"
  | "byok-dictation"
  | "local-setup";

export type OnboardingSetupMode = "byok" | "local" | null;
export type OnboardingCompletionMode = Exclude<OnboardingSetupMode, null>;

export interface OnboardingByokDraft {
  selectedProvider: string;
  selectedModel: string;
}

export interface OnboardingResumeState {
  dictationHotkeyConfirmed: boolean;
  /** The BYOK step's draft, so a relaunch reopens on the same provider and model. */
  byok: OnboardingByokDraft | null;
}

export interface OnboardingSession {
  version: typeof ONBOARDING_FLOW_VERSION;
  currentStepId: OnboardingStepId;
  history: OnboardingStepId[];
  setupMode: OnboardingSetupMode;
  permissionGuide: PermissionGuideId | null;
  resume: OnboardingResumeState;
}

export interface OnboardingRouteContext {
  setupMode: OnboardingSetupMode;
}

export const BASE_ROUTE: OnboardingStepId[] = [
  "permissions",
  "languages",
  "dictation-hotkey",
  "setup-choice",
];

const SETUP_ROUTES: Record<OnboardingCompletionMode, OnboardingStepId[]> = {
  byok: ["byok-dictation"],
  local: ["local-setup"],
};

// Canonical flow order, independent of any one route. reconcileStepWithRoute uses
// it to clamp instead of jumping to the end of the route.
const STEP_ORDER: OnboardingStepId[] = [
  "permissions",
  "languages",
  "dictation-hotkey",
  "setup-choice",
  "byok-dictation",
  "local-setup",
];

const KNOWN_STEPS = new Set<OnboardingStepId>(STEP_ORDER);
const PERMISSIONS_STEP_INDEX = STEP_ORDER.indexOf("permissions");

export function shouldInitializeMacAccessibilityFeatures(stepId: OnboardingStepId): boolean {
  return STEP_ORDER.indexOf(stepId) >= PERMISSIONS_STEP_INDEX;
}

/**
 * Steps that render in the compact frame. That frame has no footer, so these
 * steps show no progress row and are left out of the count entirely — landing on
 * `languages` reads as "1 of N", not "2 of N" for a step the user never saw a
 * counter on.
 */
export const COMPACT_STEPS: ReadonlySet<OnboardingStepId> = new Set<OnboardingStepId>([
  "permissions",
]);

export type OnboardingWindowMode = "compact" | "expanded" | "local-setup";

/**
 * The window size a step asks main for. Local setup gets a taller window than the
 * other expanded steps: its card, with its download rows, would otherwise scroll its
 * heading and button out of view. The card's placeholder renders on the same step,
 * so the window doesn't move when the plan lands.
 */
export function getOnboardingWindowMode(stepId: OnboardingStepId): OnboardingWindowMode {
  if (COMPACT_STEPS.has(stepId)) return "compact";
  return stepId === "local-setup" ? "local-setup" : "expanded";
}

export function createOnboardingResumeState(): OnboardingResumeState {
  return {
    dictationHotkeyConfirmed: false,
    byok: null,
  };
}

export function createOnboardingSession(): OnboardingSession {
  return {
    version: ONBOARDING_FLOW_VERSION,
    currentStepId: "permissions",
    history: [],
    setupMode: null,
    permissionGuide: null,
    resume: createOnboardingResumeState(),
  };
}

/**
 * FreeWhispr's route: the permission grants, the spoken languages, the dictation
 * hotkey, then one setup branch. Choosing BYOK or Local appends that branch's step,
 * so the same saved session keeps its place when the wizard resumes.
 */
export function getOnboardingRoute(context: OnboardingRouteContext): OnboardingStepId[] {
  return context.setupMode ? [...BASE_ROUTE, ...SETUP_ROUTES[context.setupMode]] : [...BASE_ROUTE];
}

export function isOnboardingStepId(value: unknown): value is OnboardingStepId {
  return typeof value === "string" && KNOWN_STEPS.has(value as OnboardingStepId);
}

function isPermissionGuideId(value: unknown): value is PermissionGuideId {
  return value === "microphone" || value === "accessibility";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function parseByokDraft(value: unknown): OnboardingByokDraft | null {
  if (!isRecord(value)) return null;
  const selectedProvider = typeof value.selectedProvider === "string" ? value.selectedProvider : "";
  const selectedModel = typeof value.selectedModel === "string" ? value.selectedModel : "";
  return selectedProvider || selectedModel ? { selectedProvider, selectedModel } : null;
}

function parseOnboardingResumeState(value: unknown): OnboardingResumeState {
  const defaults = createOnboardingResumeState();
  if (!isRecord(value)) return defaults;
  return {
    dictationHotkeyConfirmed: value.dictationHotkeyConfirmed === true,
    byok: parseByokDraft(value.byok),
  };
}

/**
 * A session saved by an older build names steps this flow no longer has and lacks
 * fields it relies on, so the version check discards it outright: the wizard
 * restarts from permissions instead of resuming onto a step that no longer exists.
 */
export function parseOnboardingSession(value: string | null): OnboardingSession | null {
  if (!value) return null;

  try {
    const parsed = JSON.parse(value) as Partial<OnboardingSession>;
    if (parsed.version !== ONBOARDING_FLOW_VERSION) return null;
    if (!isOnboardingStepId(parsed.currentStepId) || !Array.isArray(parsed.history)) return null;

    const setupMode = parsed.setupMode;
    if (
      setupMode !== null &&
      setupMode !== undefined &&
      setupMode !== "byok" &&
      setupMode !== "local"
    )
      return null;

    return {
      version: ONBOARDING_FLOW_VERSION,
      currentStepId: parsed.currentStepId,
      history: parsed.history.filter(isOnboardingStepId),
      setupMode: setupMode === "byok" || setupMode === "local" ? setupMode : null,
      permissionGuide: isPermissionGuideId(parsed.permissionGuide) ? parsed.permissionGuide : null,
      resume: parseOnboardingResumeState(parsed.resume),
    };
  } catch {
    return null;
  }
}

// Steps that show their own per-row download progress. The background download
// tray keeps its hands off them: local-setup cancels and resumes its queue itself.
const DOWNLOAD_OWNING_STEPS: ReadonlySet<OnboardingStepId> = new Set<OnboardingStepId>([
  "local-setup",
]);

export function isDownloadOwningOnboardingStepActive(sessionValue: string | null): boolean {
  const stepId = parseOnboardingSession(sessionValue)?.currentStepId;
  return stepId !== undefined && DOWNLOAD_OWNING_STEPS.has(stepId);
}

/**
 * Map a step onto the caller's route, for when a saved session names a step the
 * current route no longer has (the setup mode changed, or a dev jump asks for an
 * off-route step).
 *
 * Clamps to the route step nearest in the canonical order, ties going to the
 * earlier one so nothing gets skipped.
 */
export function reconcileStepWithRoute(
  stepId: OnboardingStepId,
  route: OnboardingStepId[]
): OnboardingStepId {
  if (route.includes(stepId)) return stepId;
  const target = STEP_ORDER.indexOf(stepId);
  if (target === -1 || route.length === 0) return route[0] ?? "permissions";
  return route.reduce((best, candidate) => {
    const bestDistance = Math.abs(STEP_ORDER.indexOf(best) - target);
    const candidateDistance = Math.abs(STEP_ORDER.indexOf(candidate) - target);
    return candidateDistance < bestDistance ? candidate : best;
  }, route[0]);
}

export function getNextOnboardingStep(
  currentStepId: OnboardingStepId,
  route: OnboardingStepId[]
): OnboardingStepId | null {
  const index = route.indexOf(currentStepId);
  return index >= 0 ? (route[index + 1] ?? null) : (route[0] ?? null);
}

export interface OnboardingProgressState {
  /** Zero-based position among the counted steps. */
  index: number;
  /** Number of counted steps in the current route. */
  total: number;
}

/**
 * Progress across the live route: one dot per step the user will actually see a
 * counter on, filled up to the current one.
 *
 * The total comes from the route rather than a constant because the route itself
 * is conditional: choosing BYOK or Local appends that branch's step, so the row
 * grows by one dot at that moment.
 *
 * Returns null when there is nothing worth drawing: a compact step, an off-route
 * step, or a route with fewer than two counted steps.
 */
export function getOnboardingProgress(
  stepId: OnboardingStepId,
  route: OnboardingStepId[]
): OnboardingProgressState | null {
  if (COMPACT_STEPS.has(stepId)) return null;

  const counted = route.filter((candidate) => !COMPACT_STEPS.has(candidate));
  const index = counted.indexOf(stepId);
  if (index === -1 || counted.length < 2) return null;

  return { index, total: counted.length };
}
