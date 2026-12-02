import { create } from "zustand";

/**
 * FreeWhispr has no accounts, workspaces or managed devices. These are the
 * no-op stand-ins the dictation path still reads so its control flow stays
 * unchanged: nothing is ever managed, and every scope is the user's own.
 */
// The dormant managed/enterprise branches still narrow on kind and read
// provider/model fields, so the shim type stays deliberately loose.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ManagedScopeResolution = any;

const UNMANAGED = { kind: "unmanaged" };

export function getManagedScopeResolution(
  _scope?: string,
  _setupMode?: string,
  _transport?: string
): ManagedScopeResolution {
  return UNMANAGED;
}

export function useManagedScopeResolution(
  _scope?: string,
  _setupMode?: string,
  _transport?: string
): ManagedScopeResolution {
  return UNMANAGED;
}

export function refreshEnterpriseIdentityForUse(): undefined {
  return undefined;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const useEnterpriseIdentityStore = create<any>(() => ({
  clear: () => {},
  config: null,
  accountId: null,
  workspaceId: null,
  authGeneration: null,
  record: null,
}));
