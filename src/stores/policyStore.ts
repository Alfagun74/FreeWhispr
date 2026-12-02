import { create } from "zustand";
import type { PolicyDecisionSnapshot } from "./policyRules";

/**
 * FreeWhispr has no managed workspace, no device policy and no account, so the
 * renderer policy state is a fixed "unmanaged, unrestricted" snapshot. Keeping
 * the store means policy-aware components fall through their permissive
 * branches instead of being rewritten one at a time.
 */
export interface PolicyState extends PolicyDecisionSnapshot {
  /** Account whose policy is represented by this renderer state. Always null. */
  accountId: string | null;
  authGeneration: number | null;
  revision: number;
  managed: boolean;
  deviceReady: boolean;
  deviceManaged: boolean;
  workspaceManaged?: boolean;
  workspaceRequired?: boolean;
  localOnly: boolean;
  requireSignIn: boolean;
  code?: string;
  bootstrap: () => Promise<void>;
}

/** No policy is ever fetched: there is no workspace and no auth server. */
export function refreshEffectivePolicy(_options: { refresh?: boolean } = {}): Promise<void> {
  return Promise.resolve();
}

export const usePolicyStore = create<PolicyState>()(() => ({
  deviceReady: true,
  deviceManaged: false,
  localOnly: false,
  requireSignIn: false,
  bootstrap: refreshEffectivePolicy,
  accountId: null,
  authGeneration: null,
  revision: 0,
  status: "unmanaged",
  managed: false,
  policy: null,
  appVersion: null,
  workspaceManaged: false,
  workspaceRequired: false,
}));
